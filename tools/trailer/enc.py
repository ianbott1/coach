import os
import subprocess as sp,sys
FF=os.environ.get('FFMPEG') or __import__('imageio_ffmpeg').get_ffmpeg_exe(); O=os.environ['OV']+'/'; C=os.path.abspath('dist/clips')+'/'
src,name=sys.argv[1],sys.argv[2]
def go(vf,crf,out,extra=[]): 
    r=sp.run([FF,'-y','-loglevel','error','-framerate','60','-i',O+src+'/%05d.jpg','-i',O+'mix.wav','-vf',vf+',scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-af','loudnorm=I=-14:TP=-1.5:LRA=7','-ar','48000','-c:v','libx264','-profile:v','high','-preset','slow','-crf',str(crf),*extra,'-g','120','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',C+out],capture_output=True,text=True); print(out,r.returncode,r.stderr[-300:])
go('null',17,name+'.mp4',['-maxrate','24M','-bufsize','36M'])
go('scale=1280:720:flags=lanczos',22,name+'-720p.mp4',['-maxrate','3300k','-bufsize','6600k'])
