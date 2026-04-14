import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky, Environment, KeyboardControls, PerformanceMonitor } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { Settings, MousePointer2 } from 'lucide-react';
import MainScene from './components/MainScene';
import './index.css';

const keyboardMap = [
  { name: 'forward', keys: ['ArrowUp', 'w', 'W'] },
  { name: 'backward', keys: ['ArrowDown', 's', 'S'] },
  { name: 'left', keys: ['ArrowLeft', 'a', 'A'] },
  { name: 'right', keys: ['ArrowRight', 'd', 'D'] },
  { name: 'jump', keys: ['Space'] },
];

function App() {
  const [params, setParams] = useState({
    windSpeed: 1.0,
    windDirection: 0.5,
    grassDensity: 50000,
    timeOfDay: 12,
  });

  const [dpr, setDpr] = useState(1.5);

  const handleParamChange = (e) => {
    const { name, value } = e.target;
    setParams(prev => ({ ...prev, [name]: parseFloat(value) }));
  };

  const sunPosition = [
    Math.cos((params.timeOfDay / 24) * Math.PI * 2) * 50,
    Math.sin((params.timeOfDay / 24) * Math.PI) * 50,
    Math.sin((params.timeOfDay / 24) * Math.PI * 2) * 50,
  ];

  return (
    <>
      <KeyboardControls map={keyboardMap}>
        <Canvas shadows dpr={dpr} camera={{ position: [0, 2, 5], fov: 60 }}>
          <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(2)} />
          
          <color attach="background" args={['#0d1117']} />
          <fog attach="fog" args={['#a8c0d8', 10, 100]} />

          <Sky sunPosition={sunPosition} turbidity={0.1} rayleigh={0.3} mieCoefficient={0.005} mieDirectionalG={0.8} distance={100} />
          <ambientLight intensity={0.5} />
          <directionalLight
            castShadow
            position={sunPosition}
            intensity={2.0}
            shadow-mapSize={[4096, 4096]}
            shadow-bias={-0.0001}
            shadow-camera-near={1}
            shadow-camera-far={150}
            shadow-camera-left={-60}
            shadow-camera-right={60}
            shadow-camera-top={60}
            shadow-camera-bottom={-60}
          />
          
          {/* Subtle Environment IBL */}
          <Environment preset="forest" background={false} blur={0.6} />

          <Physics gravity={[0, -9.81, 0]}>
            <MainScene params={params} />
          </Physics>

        </Canvas>
      </KeyboardControls>

      <div className="ui-container">
        <div className="ui-header">
          <div className="title-glass">
            <h1>Natura 3D</h1>
            <p>Procedural Interactive Environment</p>
          </div>
          
          <div className="controls-glass">
            <h2><Settings size={20} /> Parameters</h2>
            
            <div className="control-group">
              <label>
                <span>Wind Force</span>
                <span>{params.windSpeed.toFixed(1)}</span>
              </label>
              <input type="range" name="windSpeed" min="0" max="5" step="0.1" value={params.windSpeed} onChange={handleParamChange} className="control-slider" />
            </div>

            <div className="control-group">
              <label>
                <span>Time of Day</span>
                <span>{Math.floor(params.timeOfDay)}:00</span>
              </label>
              <input type="range" name="timeOfDay" min="6" max="18" step="0.1" value={params.timeOfDay} onChange={handleParamChange} className="control-slider" />
            </div>
            
             <div className="control-group">
              <label>
                <span>Grass Amount (Requires Reload)</span>
                <span>{(params.grassDensity / 1000).toFixed(0)}k</span>
              </label>
              <input type="range" name="grassDensity" min="10000" max="500000" step="20000" value={params.grassDensity} onChange={handleParamChange} className="control-slider" />
            </div>
          </div>
        </div>

        <div className="crosshair"></div>

        <div className="footer-hint">
          <MousePointer2 size={16} /> Click to lock mouse and move (W,A,S,D to move, Space to jump)
        </div>
      </div>
    </>
  );
}

export default App;
