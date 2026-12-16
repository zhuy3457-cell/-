import Foundation
import CryptoKit
import Security
import LocalAuthentication

// A site-specific login stored in the user's Keychain. The reader exposes no
// secret output and never sends the Site credential outside the paired origin.
struct Pairing: Codable { let url:String; let token:String; let signingKey:Data }
struct Setup: Decodable { let url:String; let token:String }
enum Failure: Error { case setup, keychain, reply }
let service = "com.suxue.study.backup"
let args=CommandLine.arguments
func base(_ id:String)->[String:Any] {
    [kSecClass as String:kSecClassGenericPassword,kSecAttrService as String:service,kSecAttrAccount as String:id]
}
func origin(_ raw:String) throws -> URL {
    guard raw.range(of:#"^https://[a-z0-9-]+\.[a-z0-9-]+\.chatgpt\.site$"#,options:.regularExpression) != nil,
          let url=URL(string:raw) else { throw Failure.setup }
    return url
}
func pair(_ id:String) throws {
    print("Ready"); fflush(stdout)
    guard let line=readLine() else { throw Failure.setup }
    let setup=try JSONDecoder().decode(Setup.self,from:Data(line.utf8))
    _=try origin(setup.url)
    guard !setup.token.isEmpty else { throw Failure.setup }
    let signer=P256.Signing.PrivateKey()
    let item=Pairing(url:setup.url,token:setup.token,signingKey:signer.rawRepresentation)
    var query=base(id)
    query[kSecAttrAccessible as String]=kSecAttrAccessibleWhenUnlockedThisDeviceOnly
    query[kSecValueData as String]=try JSONEncoder().encode(item)
    let result=SecItemAdd(query as CFDictionary,nil)
    guard result==errSecSuccess else { fputs("Keychain \(result)\n",stderr);throw Failure.keychain }
    print("{\"publicKey\":\"\(signer.publicKey.x963Representation.base64EncodedString())\"}")
}
final class NoRedirect:NSObject,URLSessionTaskDelegate {
    func urlSession(_ session: URLSession,task:URLSessionTask,willPerformHTTPRedirection response:HTTPURLResponse,
                    newRequest request:URLRequest,completionHandler:@escaping (URLRequest?)->Void){completionHandler(nil)}
}
func pull(_ id:String,_ previous:String) throws {
    var query=base(id)
    query[kSecReturnData as String]=true
    let context=LAContext()
    context.interactionNotAllowed=true
    query[kSecUseAuthenticationContext as String]=context
    var item:CFTypeRef?
    guard SecItemCopyMatching(query as CFDictionary,&item)==errSecSuccess,let data=item as? Data else {throw Failure.keychain}
    let link=try JSONDecoder().decode(Pairing.self,from:data)
    let url=try origin(link.url).appendingPathComponent("api/backup-pull")
    let now=String(Int(Date().timeIntervalSince1970))
    let signer=try P256.Signing.PrivateKey(rawRepresentation:link.signingKey)
    let message=Data("suxue-v1\n\(link.url)\n\(now)\n\(previous)".utf8)
    let proof=try signer.signature(for:message).rawRepresentation.base64EncodedString()
    var req=URLRequest(url:url,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:35)
    req.httpMethod="POST"
    req.setValue("Bearer "+link.token,forHTTPHeaderField:"OAI-Sites-Authorization")
    req.setValue(now,forHTTPHeaderField:"X-Suxue-Time")
    req.setValue(proof,forHTTPHeaderField:"X-Suxue-Proof")
    req.setValue(previous,forHTTPHeaderField:"X-Suxue-Saved")
    let cfg=URLSessionConfiguration.ephemeral
    cfg.httpCookieStorage=nil; cfg.urlCache=nil; cfg.urlCredentialStorage=nil
    let session=URLSession(configuration:cfg,delegate:NoRedirect(),delegateQueue:nil)
    let done=DispatchSemaphore(value:0)
    session.dataTask(with:req){ body,response,error in
        let code=(response as? HTTPURLResponse)?.statusCode ?? 0
        if code==200, let body=body, body.count<=64*1024*1024, response?.mimeType=="application/json" {
            FileHandle.standardOutput.write(body)
        } else { print("{\"http\":\(code)}") }
        done.signal()
    }.resume()
    guard done.wait(timeout:.now()+40) == .success else {throw Failure.reply}
    session.invalidateAndCancel()
}
do {
    guard args.count>=3 else {throw Failure.setup}
    if args[1]=="pair" {try pair(args[2])}
    else if args[1]=="pull" && args.count==4 {try pull(args[2],args[3])}
    else {throw Failure.setup}
} catch { fputs("Cannot complete SuXue operation\n",stderr); exit(1) }
