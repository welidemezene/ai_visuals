import React, { useState, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, MeshDistortMaterial, Sphere, Environment, Float, ContactShadows } from '@react-three/drei'
import { easing } from 'maath' // For smooth physics transitions

// --- CONFIGURATION FOR THE 5 STATES ---
const STATES = {
  idle: {
    color: "#E8E8E8", // Clean Silver/White
    distort: 0.3,
    speed: 1.5,
    roughness: 0.2,
    scale: 1
  },
  thinking: {
    color: "#8E2DE2", // Deep AI Purple
    distort: 0.8,     // High distortion (Brainstorming)
    speed: 5,         // Fast movement
    roughness: 0.4,
    scale: 0.9        // Slight shrink (Concentrating)
  },
  working: {
    color: "#00C9FF", // Active Blue/Cyan
    distort: 0.4,     // Controlled waves
    speed: 3,         // Steady pace
    roughness: 0.1,
    scale: 1.1        // Slight growth
  },
  attention: {
    color: "#FFD700", // Alert Gold/Orange
    distort: 0.1,     // Almost solid (Listening)
    speed: 0.5,       // Very slow
    roughness: 0.1,
    scale: 1.2        // Big presence
  },
  outcome: {
    color: "#00FF88", // Success Green
    distort: 0.2,
    speed: 1,
    roughness: 0,     // Shiny/Clear
    scale: 1
  }
}

// 1. THE AI ORB COMPONENT
function AIOrb({ mode }) {
  const mesh = useRef()
  const material = useRef()
  
  // Get target values based on current mode
  const target = STATES[mode]

  useFrame((state, delta) => {
    // A. Smoothly interpolate COLOR
    // dampC = Damp Color
    easing.dampC(material.current.color, new THREE.Color(target.color), 0.2, delta)

    // B. Smoothly interpolate PHYSICS properties
    // damp = Damp Value (current, target, smoothness, delta)
    easing.damp(material.current, 'distort', target.distort, 0.25, delta)
    easing.damp(material.current, 'speed', target.speed, 0.2, delta)
    easing.damp(material.current, 'roughness', target.roughness, 0.2, delta)
    
    // C. Smoothly interpolate SCALE
    // damp3 = Damp Vector3
    const s = target.scale
    easing.damp3(mesh.current.scale, [s, s, s], 0.2, delta)
    
    // D. Idle Rotation (Always slowly spinning)
    mesh.current.rotation.y += delta * 0.1
    mesh.current.rotation.z += delta * 0.05
  })

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <Sphere ref={mesh} args={[1, 128, 128]}> {/* High poly for smooth waves */}
        <MeshDistortMaterial 
          ref={material}
          metalness={0.5} // Gives it that premium "Apple" sheen
          radius={1}
        />
      </Sphere>
    </Float>
  )
}

// 2. THE APP LAYOUT
export default function App() {
  const [mode, setMode] = useState('idle')

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#F5F5F7', fontFamily: 'Inter, sans-serif' }}>
      
      {/* 3D SCENE */}
      <Canvas camera={{ position: [0, 0, 4], fov: 45 }}>
        {/* Studio Lighting for "Light UI" */}
        <ambientLight intensity={1} />
        <directionalLight position={[-2, 5, 2]} intensity={1} color="#ffffff" />
        <Environment preset="city" /> {/* Adds realistic reflections */}
        
        {/* The Orb */}
        <AIOrb mode={mode} />

        {/* Grounding Shadow */}
        <ContactShadows position={[0, -2, 0]} opacity={0.4} scale={10} blur={2.5} color="#000" />
        
        <OrbitControls enableZoom={false} />
      </Canvas>

      {/* UI CONTROLS (Simulating the App Interface) */}
      <div style={{ 
        position: 'absolute', bottom: 50, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', gap: '15px', background: 'white', padding: '15px', 
        borderRadius: '50px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' 
      }}>
        {Object.keys(STATES).map((state) => (
          <button
            key={state}
            onClick={() => setMode(state)}
            style={{
              padding: '10px 20px',
              borderRadius: '30px',
              border: 'none',
              background: mode === state ? '#111' : '#f0f0f0',
              color: mode === state ? '#fff' : '#666',
              cursor: 'pointer',
              fontWeight: 500,
              textTransform: 'capitalize',
              transition: 'all 0.3s'
            }}
          >
            {state}
          </button>
        ))}
      </div>

      <div style={{ position: 'absolute', top: 40, width: '100%', textAlign: 'center', color: '#86868b' }}>
        <h2>AI CORE SYSTEM</h2>
        <p style={{ fontSize: '0.9rem' }}>Real-time State Visualization</p>
      </div>

    </div>
  )
}