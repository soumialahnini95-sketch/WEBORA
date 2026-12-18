from PIL import Image, ImageDraw, ImageFont, ImageOps
import subprocess as sp
from pathlib import Path
import os
os.chdir(Path(__file__).parent)
items=Path('projects.txt').read_text().splitlines()
# Normalised regions of the supplied screenshots, in viewing order.
regions=[[(0,.11,.68,.82),(0,.6,1,1)],[(.052,.12,.465,.54),(.54,.12,.955,.54),(.54,.56,.955,.955)],[(0,.18,.635,.8),(.645,.47,.985,.78)],[(.05,.16,.73,.69),(0,.68,1,1)],[(.21,.025,.96,.42),(.22,.42,.96,.80)],[(.06,.08,.52,.80),(.51,.08,.91,.84)]]
bold=ImageFont.truetype('assets/Manrope_700Bold.ttf',30)
sm=ImageFont.truetype('assets/Manrope_400Regular.ttf',18)
for idx,line in enumerate(items):
 slug,img,_,name,*_=line.split('|')
 src=Image.open('assets/'+img+'.webp').convert('RGBA')
 back=Image.new('RGBA',src.size,'#fcfaf2');back.alpha_composite(src);src=back.convert('RGB')
 W,H=1280,720
 path='assets/tour-'+img+'.mp4'
 ff=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','24','-i','-','-an','-vcodec','libx264','-threads','3','-preset','fast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',path],stdin=sp.PIPE)
 stages=[(0,0,1,1)]+regions[idx]
 def scene(box):
  bg=Image.new('RGB',(W,H),'#092d25')
  dr=ImageDraw.Draw(bg)
  dr.text((48,18),name,font=bold,fill='#f9f6e9')
  dr.text((1230,27),'WEBORA   /   0'+str(idx+1),anchor='ra',font=sm,fill='#ebd093')
  x1,y1,x2,y2=box
  crop=src.crop((round(x1*src.width),round(y1*src.height),round(x2*src.width),round(y2*src.height)))
  pic=ImageOps.contain(crop,(1184,598),Image.Resampling.LANCZOS)
  x,y=(W-pic.width)//2,70+(600-pic.height)//2
  bg.paste(pic,(x,y));return bg,x,y,pic.width,pic.height
 prev=None
 for i,box in enumerate(stages):
  frame,x,y,w,h=scene(box)
  for n in range(72):
   b=frame.copy()
   draw=ImageDraw.Draw(b)
   if i<len(stages)-1 and i==0 and n>30:
    u,v,r,t=stages[1]
    draw.rounded_rectangle((x+w*u,y+h*v,x+w*r,y+h*t),radius=9,outline='#f1c775',width=4)
   if prev is not None and n<12:
    shift=int(1280*(1-(1-n/12)**3))
    b.paste(prev.crop((shift,0,1280,720)),(0,0))
   draw.rectangle((48,692,1232,694),fill='#396157')
   draw.rectangle((48,692,48+1184*(i*72+n+1)/(72*len(stages)),694),fill='#e6bf7d')
   ff.stdin.write(b.tobytes())
  prev=b
 ff.stdin.close();assert ff.wait()==0
 print(path,Path(path).stat().st_size,flush=True)
