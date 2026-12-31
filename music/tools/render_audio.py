#!/usr/bin/env python3
"""Render the existing Atlas exercises with a local General MIDI SoundFont.

Usage: python tools/render_audio.py --soundfont /path/to/TimGM6mb.sf2
Dependencies for regeneration only: Node.js, Python/numpy, FluidSynth, FFmpeg.
Each MP3 contains three consecutive 16-second mono stems. Percussion is
intentionally silent here: the website preserves its original percussion.
"""
import argparse
import ctypes as C
import ctypes.util
import json
from pathlib import Path
import subprocess
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
RATE = 24000
SECONDS = 16
SIZE = RATE * SECONDS
SCALE = (0, 0, 2, 4, 5, 7, 9, 11, 12)
# 0-based GM program, MIDI starting pitch, velocity, articulation, mono peak.
# In each row the order follows atlas.js (the visual order).
CHOICES = {
  0: [(52,48,75,'voice',.42),(53,48,67,'voice',.32),(52,48,58,'voice',.25)],
  1: [(52,60,78,'voice',.46),(53,60,72,'voice',.38),(52,48,78,'voice',.43)],
  2: [(6,60,81,'pluck',.35),(40,60,77,'legato',.48),(42,36,82,'legato',.43)],
  3: [(0,60,77,'piano',.48),(0,48,69,'piano',.34),(42,36,75,'legato',.38)],
  4: [(0,60,77,'piano',.45),(42,48,76,'legato',.31),(0,48,65,'piano',.35)],
  6: [(22,60,80,'phrase',.43),(25,48,81,'pluck',.42),(32,36,82,'bass',.41)],
  7: [None,(65,60,79,'phrase',.48),(32,36,83,'bass',.43)],
  9: [(0,60,91,'piano',.5),None,(32,36,86,'bass',.43)],
  10:[(53,60,85,'voice',.5),None,(52,48,80,'voice',.43)],
  11:[(29,48,90,'riff',.5),None,(33,36,85,'bass',.44)],
  12:[(27,60,84,'chord',.46),(33,36,83,'bass',.44),None],
  13:[None,(33,36,86,'bass',.49),None],
  15:[None,(4,60,80,'chord',.46),None]
}

def read_styles():
    code = """const fs=require('fs');const location={search:''};
    eval(fs.readFileSync('datos.js','utf8')+'\\n'+
         fs.readFileSync('atlas.js','utf8').split('function graph')[0]+
         '\\nconsole.log(JSON.stringify(estilos.map(s=>({i:s.i,id:s.id,tracks:s.tracks}))))');"""
    return json.loads(subprocess.check_output(['node','-e',code],cwd=ROOT))

def bind(lib, name, args, restype=C.c_int):
    fn = getattr(lib, name)
    fn.argtypes, fn.restype = args, restype
    return fn

def render(font, track, style_id, choice, row):
    program, base, velocity, articulation, target_peak = choice
    fluid = C.CDLL(ctypes.util.find_library('fluidsynth'))
    ptr, integer, string, real = C.c_void_p, C.c_int, C.c_char_p, C.c_double
    new_settings = bind(fluid,'new_fluid_settings',[],ptr)
    setnum = bind(fluid,'fluid_settings_setnum',[ptr,string,real])
    setint = bind(fluid,'fluid_settings_setint',[ptr,string,integer])
    new_synth = bind(fluid,'new_fluid_synth',[ptr],ptr)
    sfload = bind(fluid,'fluid_synth_sfload',[ptr,string,integer])
    select = bind(fluid,'fluid_synth_program_select',[ptr,integer,integer,integer,integer])
    noteon = bind(fluid,'fluid_synth_noteon',[ptr,integer,integer,integer])
    noteoff = bind(fluid,'fluid_synth_noteoff',[ptr,integer,integer])
    write = bind(fluid,'fluid_synth_write_float',[ptr,integer,ptr,integer,integer,ptr,integer,integer])
    delete_synth = bind(fluid,'delete_fluid_synth',[ptr],None)
    delete_settings = bind(fluid,'delete_fluid_settings',[ptr],None)
    settings = new_settings()
    setnum(settings,b'synth.sample-rate',RATE)
    setnum(settings,b'synth.gain',0.7)
    setint(settings,b'synth.reverb.active',1)
    setint(settings,b'synth.chorus.active',0)
    synth = new_synth(settings)
    sfid = sfload(synth,str(font).encode(),1)
    if sfid < 0 or select(synth,0,sfid,0,program) != 0:
        raise RuntimeError(f'SoundFont / program failed: {program}')
    events = []
    step = 4/len(track)
    attacks = [(j,int(c)) for j,c in enumerate(track) if c.isdigit() and int(c)>0]
    for loop in range(4):
        for k,(j,degree) in enumerate(attacks):
            gap = (attacks[k+1][0]-j)*step if k+1<len(attacks) else (len(track)-j)*step
            if articulation in ('voice','legato','phrase'):
                length = gap * (.92 if style_id<5 else .82)
            elif articulation == 'chord':
                length = min(.19,gap*.78)
            elif articulation == 'bass':
                length = min(.46,gap*.84)
            elif articulation == 'riff':
                length = min(.39,gap*.82)
            elif articulation == 'piano':
                length = min(.72,gap*.88)
            else:
                length = min(.36,gap*.78)
            if style_id == 0 and j in (6,16,18):
                length *= .6
            # Exactly the existing scale degrees and rhythmic attacks; no imported melodies.
            key = base + SCALE[degree]
            pitches = [key,key+7] if articulation=='chord' else [key]
            start = round((4*loop+j*step)*RATE)
            end = min(SIZE, start+max(1,round(length*RATE)))
            vel = max(1,min(127,velocity + (3 if j==0 else (-2 if j%2 else 1))))
            for p in pitches:
                events.append((start,1,p,vel))
                events.append((end,0,p,0))
    left=np.zeros(SIZE,dtype=np.float32);right=np.zeros_like(left)
    cursor=0
    try:
        for tick,on,key,vel in sorted(events+[(SIZE,0,0,0)]):
            if tick>cursor:
                rc=write(synth,tick-cursor,left.ctypes.data,cursor,1,right.ctypes.data,cursor,1)
                if rc: raise RuntimeError('FluidSynth render failed')
                cursor=tick
            if on: noteon(synth,0,key,vel)
            else: noteoff(synth,0,key)
    finally:
        delete_synth(synth);delete_settings(settings)
    mono=(left+right)*.5
    peak=float(np.max(np.abs(mono)))
    if not np.isfinite(peak) or peak<1e-5:
        raise RuntimeError(f'Silent/invalid stem {style_id}/{row}')
    mono *= target_peak/peak
    mono[-240:] *= np.linspace(1,0,240)
    return mono

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--soundfont',type=Path,default=Path('/usr/share/sounds/sf2/TimGM6mb.sf2'))
    args=p.parse_args()
    (ROOT/'audio').mkdir(exist_ok=True)
    for s in read_styles():
        if s['i'] not in CHOICES: continue
        tracks=[]
        for row,(track,choice) in enumerate(zip(s['tracks'],CHOICES[s['i']])):
            if choice:
                tracks.append(render(args.soundfont,track,s['i'],choice,row))
            else:
                assert not any(c.isdigit() for c in track)
                tracks.append(np.zeros(SIZE,dtype=np.float32))
        pcm=(np.clip(np.concatenate(tracks),-1,1)*32767).astype('<i2')
        outfile=ROOT/'audio'/f"{s['id']}.mp3"
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','s16le','-ar',str(RATE),'-ac','1','-i','pipe:0','-c:a','libmp3lame','-q:a','5',str(outfile)],input=pcm.tobytes(),check=True)
        print(s['id'],outfile.stat().st_size,flush=True)
if __name__=='__main__': main()
