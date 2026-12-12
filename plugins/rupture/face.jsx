// SPDX-License-Identifier: GPL-3.0-or-later
import {useEffect,useState} from 'react'

export default function Rupture(face) {
  const {Panel, Screen, Dial, Readout, Switch, Detail, rect: box} = face.kit
  const {meter, frame, params:p, patterned} = face
  const [playing, show] = useState(null)
  useEffect(() => frame(() => {
    const next = meter.playing() ? meter.event()?.sliceDisplay?.k : null
    show(next ?? null)
  }), [frame,meter])
  const k = 'slice' in patterned ? playing : Math.round(p.slice)-1
  const current = meter.event()?.rupturevoice
  const display = (key,v) => key in patterned && meter.playing() ? current?.[key] ?? v : v
  function draw(g,w,h,m) {
    const data = m.event()?.sliceDisplay
    const b = data?.bounds?.map(x=>x/data.n*w) ?? Array.from({length:9},(_,i)=>i*w/8)
    g.fillStyle='#0018ae';g.fillRect(0,0,w,h)
    if (k!=null) {g.fillStyle='#03a9ee';g.fillRect(b[k],0,b[k+1]-b[k],h)}
    g.fillStyle='#a1edff';g.shadowColor='#65cfff';g.shadowBlur=4
    if (data?.wave) {
      data.wave.forEach((a,i) => g.fillRect(i*w/data.wave.length,25-a*24,1,1+a*48))
      if (m.playing()) {
        const position = (m.time()-data.t)*data.rate*data.speed
        if (position>=0 && position<data.last-data.bounds[data.k]) {
          g.fillStyle='white';g.fillRect((data.reverse ? data.last-position : data.bounds[data.k]+position)*w/data.n,0,2,53)
        }
      }
    } else {
      g.font='bold 11px monospace';g.textAlign='center'
      for (let i=0;i<8;i++) g.fillText('0'+(i+1),(i+.5)*w/8,30)
    }
    g.fillStyle='#c7f7ff'
    for (const x of b) { g.fillRect(x,0,1,52);g.fillRect(x,0,5,3) }
  }
  return <Panel face={face}>
    <Screen face={face} rect={[32,49,453,76]} draw={draw} style={{borderRadius:4}}/>
    <Dial face={face} name="slice" value={k == null ? undefined : k/7} size={81} x={567} y={91} color="#fff" len={.12}/>
    <Readout face={face} name="pitch" x={38} y={101} width={100} text={v=>'PITCH '+display('pitch',v)+' ST'} color="#acf7ff"/>
    <Readout face={face} name="tone" x={143} y={101} width={112} text={v=>'TONE '+v+' HZ'} color="#acf7ff"/>
    <Readout face={face} name="fade" x={260} y={101} width={104} text={v=>'FADE '+Math.round(v*100)+'%'} color="#acf7ff"/>
    <Switch name="reverse" style={{...box(369,101,110,20), background:'#02104c', color:'#acf7ff', font:'bold 11px monospace'}}>
      {({value})=>display('reverse',value)>=.5?'◀ REVERSE':'▶ FORWARD'}</Switch>
    {Array.from({length:8},(_,i) => <button key={i} type="button" aria-label={'Slice '+(i+1)} aria-pressed={k===i}
      disabled={'slice' in patterned} title={'slice' in patterned ? 'Slice follows the pattern' : 'Play slice '+(i+1)}
      onClick={()=>face.set('slice',i+1)} style={{...box(33+58*i,145,49,40), borderRadius:5, border:0, padding:0,
        background:'transparent', cursor:'slice' in patterned ? 'not-allowed':'pointer', color:'#110c10', font:'bold 19px Arial'}}>
      <Detail face={face} source={[k===i?206:33,145,49,40]} dest={[0,0]} style={{borderRadius:5}}/>
      <span style={{...box(12,7,25,25), lineHeight:'25px', background:k===i?'#06dfff':'#a99385',
        boxShadow:'0 0 7px '+(k===i?'#09ffff':'#aa9585'),borderRadius:5}}>{i+1}</span>
    </button>)}
    {['cut','play'].map((name,i)=><Switch key={name} name={name} style={{...box(514+55*i,147,44,29)}}>
      {({on})=><span style={{...box(0,0,44,29),borderRadius:4, boxShadow:on?'inset 0 0 10px cyan,0 0 6px #29ebff':'none'}}/>}
    </Switch>)}
  </Panel>
}
