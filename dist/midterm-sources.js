const midtermCities = new Map([
  ['huaian','淮安'], ['nanjing','南京'], ['suzhou','苏州'], ['wuxi','无锡'], ['changzhou','常州'],
  ['xuzhou','徐州'], ['nantong','南通'], ['lianyungang','连云港'], ['yancheng','盐城'],
  ['yangzhou','扬州'], ['zhenjiang','镇江'], ['taizhou','泰州'], ['suqian','宿迁']
]);

const midtermFormats = new Map([
  ['preview',{name:'题目预览',action:'预览试题'}],
  ['paper',{name:'单卷详情',action:'查看单卷'}],
  ['directory',{name:'来源目录',action:'打开目录'}]
]);

// 城市、学科、标题、答案标注、来源类型、获取说明、网址。
// 答案和获取方式按来源页面标注，原卷未逐页核验。
const midtermSources = [
  ['huaian','math','清江浦中学期中调研','含答案','preview','完整 PDF 为 VIP','https://max.book118.com/html/2026/1123/8014073003011000.shtm'],
  ['nanjing','math','南京市第二十九中学','含答案','paper','下载需点券','https://www.szzx100.cn/Item/170207.aspx'],
  ['nanjing','chinese','南京各区初一期中语文卷','汇总页称有参考答案','directory','','https://www.yeyulingfeng.com/a/1376911.html'],
  ['nanjing','english','南京各区初一期中英语卷','汇总页称有参考答案','directory','','https://www.yeyulingfeng.com/a/1376911.html'],
  ['suzhou','math','苏州市期中阳光测评','答案待核','paper','','https://szzx100.cn/Item/170264.aspx'],
  ['suzhou','chinese','苏州市期中阳光测评','含答案','directory','','https://szzx100.cn/Category_48/Index.aspx'],
  ['suzhou','history','吴中、吴江、相城区期中卷','含解析','directory','点券','https://szzx100.cn/Category_325/Index.aspx'],
  ['wuxi','math','无锡市侨谊实验中学','含答案','preview','完整 PDF 为 VIP','https://max.book118.com/html/2026/1123/8014075003011000.shtm'],
  ['wuxi','geography','宜兴市期中卷','含答案','directory','','https://www.21cnjy.com/city/jiangsu/index/'],
  ['changzhou','math','钟楼区期中卷','含答案','directory','','https://www.21cnjy.com/city/jiangsu/ziliao/'],
  ['changzhou','chinese','常州市实验初级中学','含解析','directory','小程序领取','https://shierxue.com/album/jiangsu.html'],
  ['changzhou','civics','新北区圩塘中学','含解析','directory','小程序领取','https://shierxue.com/album/jiangsu.html'],
  ['xuzhou','math','徐州市期中卷','含解析','paper','下载需点券','https://www.szzx100.cn/Item/170503.aspx'],
  ['xuzhou','math','徐州市七校期中卷','含解析','paper','','https://www.szzx100.cn/Item/170504.aspx'],
  ['xuzhou','history','新沂市期中卷','含答案','directory','扫描版','https://www.21cnjy.com/city/jiangsu/'],
  ['nantong','english','通州区期中统考','含解析','paper','小程序领取','https://shierxue.com/p/108166.html'],
  ['nantong','chinese','启东市期中卷','答案待核','preview','','https://www.ht88.com/downinfo/1037411.html'],
  ['nantong','geography','启东市期中卷','含答案','directory','','https://www.21cnjy.com/city/jiangsu/index/'],
  ['lianyungang','chinese','赣榆区期中卷','含答案','directory','','https://www.21cnjy.com/city/jiangsu/ziliao/'],
  ['lianyungang','civics','赣榆区期中卷','含答案','directory','','https://www.21cnjy.com/city/jiangsu/ziliao/'],
  ['lianyungang','history','赣榆区期中卷','含答案','directory','','https://www.21cnjy.com/city/jiangsu/'],
  ['yancheng','math','东台市第二教育联盟','含解析','directory','点券','https://www.szzx100.cn/Category_67/Index.aspx'],
  ['yancheng','biology','东台市第二教育联盟','含答案','directory','扫描版','https://tt.21cnjy.com/shengwu/2/10/'],
  ['yangzhou','math','扬州中学树人教育集团','含解析','paper','下载需点券','https://www.szzx100.cn/Item/170506.aspx'],
  ['yangzhou','english','广陵区期中卷','含答案','paper','','https://www.renrendoc.com/paper/541490835.html'],
  ['zhenjiang','math','京口区市属学校','含解析','paper','下载需点券','https://www.szzx100.cn/Item/170508.aspx'],
  ['zhenjiang','chinese','镇江市区期中卷','答案待核','preview','','https://www.ht88.com/downinfo/1036746.html'],
  ['taizhou','geography','海陵区期中卷','含答案','directory','扫描版','https://www.21cnjy.com/city/jiangsu/index/'],
  ['taizhou','biology','海陵区期中卷','含答案','directory','扫描版','https://www.21cnjy.com/city/jiangsu/ziliao/'],
  ['taizhou','math','靖江市滨江学校','无答案','paper','扫描版','https://zy.21cnjy.com/27093660'],
  ['suqian','chinese','宿豫区期中卷','答案待核','preview','','https://www.ht88.com/downinfo/1037294.html'],
  ['suqian','civics','宿豫区期中卷','含答案','directory','','https://www.21cnjy.com/city/jiangsu/ziliao/'],
  ['suqian','geography','沭阳县期中地理、生物合卷','无答案','directory','图片版','https://www.21cnjy.com/city/jiangsu/ziliao/'],
  ['suqian','biology','沭阳县期中地理、生物合卷','无答案','directory','图片版','https://www.21cnjy.com/city/jiangsu/ziliao/']
];
