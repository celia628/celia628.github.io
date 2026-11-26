import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { DoubleSide, PlaneGeometry, type CanvasTexture, type Group } from 'three'
import { paperColors, useGuestbook } from '../guestbook'
import { C, paintTexture, woodTexture } from './look'

// A freestanding brushed-metal rail. The paper hangs from real wooden pegs;
// the spring and split jaws are separate pieces, rather than push pins.
export function NoteRack({ onNote }: { onNote?: (id?: string) => void }) {
  const { notes } = useGuestbook()
  const items = useMemo(() => {
    // Keep the rail bounded even after years of messages; the complete archive
    // remains available through “查看留言”. Replies never consume a peg.
    const publicNotes = notes.filter(note => !note.parentId).slice(0, 24)
    const cards = [{ id: undefined as string | undefined, name: 'Leave a note', message: '点击创建留言\nA thought, a question,\nor just a hello.', color: paperColors.cream }, ...publicNotes.map(n => ({ ...n, color: paperColors[n.color] }))]
    return cards.map((card, index) => ({ ...card, texture: paintTexture(512, 680, g => {
      g.fillStyle = card.color; g.fillRect(0, 0, 512, 680)
      g.fillStyle = '#7b7063'; g.font = '18px monospace'; g.fillText(index === 0 ? 'CELIA’S DESK / NOTES' : 'VISITOR NOTE', 42, 110)
      g.fillStyle = '#302b25'; g.font = 'bold 42px Georgia, serif'; g.fillText(card.name, 42, 190, 428)
      g.fillStyle = '#655d52'; g.fillRect(42, 222, 428, 1)
      g.font = '25px Georgia, serif'
      let line = '', y = 282
      for (const char of card.message) {
        if (char === '\n' || g.measureText(line + char).width > 420) { g.fillText(line, 42, y); line = ''; y += 42 }
        if (y > 510) { line = '…'; break }
        if (char !== '\n') line += char
      }
      g.fillText(line, 42, y)
      g.font = '20px monospace'; g.fillText(index === 0 ? '+ WRITE SOMETHING' : 'READ NOTE ↗', 42, 616)
    }) }))
  }, [notes])
  const paper = useMemo(() => {
    const geometry = new PlaneGeometry(.126, .174, 12, 16)
    const positions = geometry.attributes.position
    for (let i = 0; i < positions.count; i++) {
      const down = (.087 - positions.getY(i)) / .174
      positions.setZ(i, .006 * down * down + .002 * Math.sin(positions.getX(i) * 30) * down)
    }
    geometry.computeVertexNormals()
    return geometry
  }, [])
  useEffect(() => () => items.forEach(item => item.texture.dispose()), [items])
  useEffect(() => () => paper.dispose(), [paper])
  return <group>
    {[-.226, .226].map(x => <group key={x}>
      <mesh position={[x, .175, 0]} castShadow><cylinderGeometry args={[.0045, .0045, .34, 20]} /><meshStandardMaterial color="#b5b6b1" metalness={.86} roughness={.32} /></mesh>
      <RoundedBox args={[.035, .012, .16]} radius={.005} position={[x, .006, .015]} castShadow receiveShadow><meshStandardMaterial color="#999b97" metalness={.8} roughness={.34} /></RoundedBox>
      {[-.052, .075].map(z => <mesh key={z} position={[x, .002, z]}><boxGeometry args={[.028, .004, .02]} /><meshStandardMaterial color={C.rubber} /></mesh>)}
    </group>)}
    <mesh position={[0, .344, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[.005, .005, .474, 24]} /><meshStandardMaterial color="#c9cac5" metalness={.9} roughness={.28} /></mesh>
    {items.map((item, index) => <group key={item.id ?? 'write'} name={`note-peg-${index}`} position={[index === 0 ? -.164 : -.052 + (index - 1) * Math.min(.036, .247 / Math.max(1, items.length - 2)), .325, .018]} rotation={[0, index === 0 ? 0 : 1.05, 0]}>
      <HangingPaper item={item} geometry={paper} index={index} onNote={onNote} />
      <WoodClip />
    </group>)}
  </group>
}

function HangingPaper({ item, geometry, index, onNote }: { item: { id?: string; texture: CanvasTexture }; geometry: PlaneGeometry; index: number; onNote?: (id?: string) => void }) {
  const pivot = useRef<Group>(null)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  useFrame(({ clock }) => {
    if (!pivot.current) return
    const time = clock.elapsedTime, phase = index * 1.37
    // The peg stays fixed. Only the free paper below its jaws rocks, slowly
    // and out of phase, with a visible breeze along the lower edge.
    pivot.current.rotation.x = reduced ? 0 : Math.sin(time * .9 + phase) * .075 + Math.sin(time * .42 + phase) * .018
    pivot.current.rotation.z = reduced ? 0 : Math.sin(time * .74 + phase + .8) * .028
  })
  return <group ref={pivot} name={`note-sway-${index}`} position={[0, -.019, 0]}>
    <mesh geometry={geometry} position={[0, -.075, 0]} castShadow receiveShadow onClick={e => { if (onNote) { e.stopPropagation(); onNote(item.id) } }} onPointerOver={e => { if (onNote) { e.stopPropagation(); document.body.style.cursor = 'pointer' } }} onPointerOut={() => { document.body.style.cursor = '' }}>
      <meshStandardMaterial map={item.texture} emissiveMap={item.texture} emissive="#ffffff" emissiveIntensity={.38} roughness={.92} side={DoubleSide} />
    </mesh>
  </group>
}

function WoodClip() {
  const wood = useMemo(() => woodTexture(64, 256, '#ceaa78', 31), [])
  useEffect(() => () => wood.dispose(), [wood])
  return <group>
    {[-1, 1].map(side => <RoundedBox key={side} args={[.012, .053, .007]} radius={.0015} position={[0, 0, side * .005]} rotation={[side * .045, 0, 0]} castShadow><meshStandardMaterial map={wood} roughness={.72} /></RoundedBox>)}
    <mesh position={[0, -.002, .009]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[.005, .001, 8, 16]} /><meshStandardMaterial color="#777771" metalness={.9} roughness={.28} /></mesh>
    <mesh position={[0, -.005, .0095]}><boxGeometry args={[.013, .0015, .001]} /><meshStandardMaterial color="#666762" metalness={.8} roughness={.3} /></mesh>
  </group>
}
