# Build the original, captioned explanation for hard-geo-two-map-routes.
# macOS; dependencies: pillow, imageio-ffmpeg, edge-tts.
# Usage: python3 scripts/build-map-route-video.py <output-directory>
# No student data is read. Narration is synthesized from the checked-in script.
from pathlib import Path
import sys,json,subprocess,wave,math
from PIL import Image,ImageDraw,ImageFont
import imageio_ffmpeg
root=Path(sys.argv[1]).resolve()
root.mkdir(parents=True,exist_ok=True)
scenes=json.loads((Path(__file__).parent/'media/map-route-scenes.json').read_text())
import asyncio,edge_tts
async def narrate():
    for i,scene in enumerate(scenes):
        if not (root/f'scene{i}.mp3').exists():
            await edge_tts.Communicate(scene['speech'],'zh-CN-XiaoxiaoNeural').save(str(root/f'scene{i}.mp3'))
asyncio.run(narrate())
font='/System/Library/Fonts/PingFang.ttc'
ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
purple='#513ba8';ink='#25233b';green='#147b6c'
for i,scene in enumerate(scenes):
    im=Image.new('RGB',(1280,720),'#f6f5fa');d=ImageDraw.Draw(im)
    def text(s,x,y,size=36,color=ink):
        d.text((x,y),s,font=ImageFont.truetype(font,size),fill=color)
    def box(x,y,w,h,color='white'):
        d.rounded_rectangle((x,y,x+w,y+h),radius=12,fill=color)
    text('苏学练习室  ·  比例尺与路线选择',60,30,26,purple)
    text(scene['title'],60,104,48,purple)
    lines=scene['lines']
    if i==3:
        text(lines[0],60,205,36)
        box(60,290,1025,65,purple);text('沿堤 820 米',80,300,32,'white')
        box(60,380,1000,65,green);text('林间 800 米',80,390,32,'white')
        text(lines[1],60,488,42,purple);text(lines[2],60,559,36)
    elif i==4:
        text(lines[0],60,205,44,purple)
        box(60,295,520,210);box(650,295,520,210)
        text('甲图：同一交会处放大',80,310,28,purple)
        text('乙图：同一交会处缩小',670,310,28,purple)
        box(270,375,30,100,purple);box(180,410,210,30,purple)
        box(910,410,12,40,purple);box(874,425,84,12,purple)
        text('交会处大小关系示意，非实际地图',60,525,26)
        text(lines[2],60,580,36,purple)
    else:
        for n,line in enumerate(lines):
            box(60,215+n*120,1160,98)
            size=42 if n==1 else 34
            while d.textbbox((0,0),line,font=ImageFont.truetype(font,size))[2]>1100:size-=1
            text(line,85,237+n*120,size,purple if n==1 else ink)
    text(f'第 {i+1} / {len(scenes)} 步  ·  普通话合成配音',60,670,22)
    im.save(root/f'slide{i}.png')
    subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-y','-i',str(root/f'scene{i}.mp3'),'-c:a','pcm_s16le',str(root/f'scene{i}.wav')],check=True)
    with wave.open(str(root/f'scene{i}.wav')) as audio: seconds=audio.getnframes()/audio.getframerate()+0.8
    subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-y','-loop','1','-framerate','4','-i',str(root/f'slide{i}.png'),'-i',str(root/f'scene{i}.mp3'),'-t',str(seconds),'-vf','format=yuv420p','-c:v','libx264','-preset','fast','-crf','24','-c:a','aac','-b:a','64k','-af','apad','-movflags','+faststart',str(root/f'part{i}.mp4')],check=True)
    print(f'Scene {i+1}: {seconds:.1f}s',flush=True)
(root/'concat.txt').write_text(''.join(f"file 'part{i}.mp4'\n" for i in range(len(scenes))))
subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(root/'concat.txt'),'-c','copy','-movflags','+faststart',str(root/'explain-map-routes.mp4')],check=True)
print('Final bytes:',(root/'explain-map-routes.mp4').stat().st_size)
