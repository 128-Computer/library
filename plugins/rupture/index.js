// SPDX-License-Identifier: GPL-3.0-or-later
// Snap eight regions to rises in short-term power. Fill sparse passages at
// their widest gap, keeping a minimum separation between accepted attacks.
export function analyse(data, rate) {
  const hop = Math.max(1, Math.round(rate * .005)), n = data.length
  const bounds = [0, n], candidates = []
  let avg = 0
  for (let i = 0; i < n; i += hop) {
    let e = 0
    for (let j = i; j < Math.min(n, i + hop); j++) e += data[j] ** 2
    e = Math.sqrt(e / hop)
    if (e > avg * 1.5 + .002) candidates.push([i, e - avg])
    avg += (e - avg) * .23
  }
  const gap = Math.min(n / 12, Math.max(rate * .042, n / 40))
  for (const [at] of candidates.sort((a, b) => b[1] - a[1])) {
    if (bounds.every(b => Math.abs(at - b) >= gap)) bounds.push(at)
    if (bounds.length === 9) break
  }
  while (bounds.length < 9) {
    bounds.sort((a, b) => a - b)
    let k = 1
    for (let i = 2; i < bounds.length; i++) if (bounds[i] - bounds[i-1] > bounds[k] - bounds[k-1]) k = i
    bounds.push(Math.floor((bounds[k] + bounds[k-1]) / 2))
  }
  const wave = new Float32Array(440)
  for (let i = 0; i < n; i++) {
    const x = Math.floor(i * wave.length / n)
    wave[x] = Math.max(wave[x], Math.abs(data[i]))
  }
  return {bounds: bounds.sort((a, b) => a - b), wave, n}
}

const cache = new WeakMap()
export default function setup({chain, instrument, sound, isSample, buffer}) {
  chain('rupture', (v, p) => v.s && isSample(v) ? {...instrument(v, 'rupturevoice', p), sliceDisplay: {}} : v)
  sound('rupturevoice', async (ctx, t, v) => {
    const src = await buffer(v.pluginSource), p = v.rupturevoice
    const sr = src.sampleRate
    if (!cache.has(src)) cache.set(src, analyse(src.getChannelData(0), sr))
    const analysis = cache.get(src)
    const k = Math.round(p.slice) - 1
    const {bounds, wave, n} = analysis
    const start = analysis.bounds[k], stop = analysis.bounds[k+1]
    const speed = 2 ** (p.pitch / 12) * Math.max(.01, Math.abs(v.speed ?? 1))
    let data = src, offset = start
    const last = p.play >= .5 ? src.length : stop
    Object.assign(v.sliceDisplay, {bounds, wave, n, k, t, rate: sr, speed, last, reverse: p.reverse >= .5})
    if (p.reverse >= .5) {
      if (!analysis.reverse) {
        const rev = ctx.createBuffer(src.numberOfChannels, src.length, sr)
        for (let c = 0; c < src.numberOfChannels; c++) rev.getChannelData(c).set(src.getChannelData(c).slice().reverse())
        analysis.reverse = rev
      }
      data = analysis.reverse
      offset = src.length - last
    }
    const duration = Math.max(1 / sr, Math.min((last - start) / sr / speed, p.cut >= .5 ? v.duration : Infinity))
    const end = t + duration
    const voice = new AudioBufferSourceNode(ctx, {buffer: data, playbackRate: speed})
    const amp = new GainNode(ctx, {gain: 0})
    const filter = new BiquadFilterNode(ctx, {type: 'lowpass', frequency: Math.min(sr * .46, p.tone)})
    voice.connect(filter).connect(amp)
    amp.gain.setValueAtTime(0, t)
    amp.gain.linearRampToValueAtTime(1, t + Math.min(.002, duration / 4))
    amp.gain.setValueAtTime(1, end - Math.min(duration * .7, .004 + p.fade * duration))
    amp.gain.linearRampToValueAtTime(0, end)
    voice.start(t, offset / sr); voice.stop(end)
    return {node: amp, end, stop: at => voice.stop(Math.min(end, at))}
  })
}
