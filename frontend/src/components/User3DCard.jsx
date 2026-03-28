import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { motion } from "framer-motion";

function UserModel() {
  const gltf = useGLTF("/models/card1.glb");
  return <primitive object={gltf.scene} scale={1.4} />;
}

class ModelErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            height: 270,
            borderRadius: 16,
            backgroundColor: "#FFFFFF",
            border: "1px solid #E0E0E0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#1C3F71",
            fontSize: 13,
          }}
        >
          Modèle 3D indisponible (/models/card1.glb)
        </div>
      );
    }

    return this.props.children;
  }
}

export function User3DCard() {
  return (
    <section
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
        border: "1px solid #E0E0E0",
      }}
    >
      <h3 style={{ margin: 0, marginBottom: 10, fontSize: 15, color: "#1C3F71" }}>
        Profil 3D utilisateur
      </h3>

      <ModelErrorBoundary>
        <div
          className="card-container"
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 270,
            backgroundColor: "#FFFFFF",
            overflow: "visible",
          }}
        >
          <motion.div
            className="card-wrapper"
            initial={{ y: 0 }}
            animate={{ y: [0, -8, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              repeatType: "loop",
              ease: "easeInOut",
            }}
            whileHover={{ scale: 1.03 }}
            style={{
              position: "relative",
              zIndex: 2,
              width: "100%",
              height: 270,
              borderRadius: 16,
              overflow: "hidden",
              background: "#FFFFFF",
              border: "1px solid #E0E0E0",
              boxShadow: "0 10px 26px rgba(28, 63, 113, 0.08)",
            }}
          >
            <div
              style={{
                position: "relative",
                zIndex: 2,
                width: "100%",
                height: "100%",
                background: "#FFFFFF",
              }}
            >
              <Canvas
                camera={{ position: [0, 1.5, 4], fov: 50 }}
                gl={{ alpha: true }}
                style={{
                  background: "#FFFFFF",
                }}
              >
                <ambientLight intensity={0.9} />
                <directionalLight position={[4, 5, 4]} intensity={1.1} />
                <Suspense fallback={null}>
                  <group rotation={[0, Math.PI / 10, 0]}>
                    <UserModel />
                  </group>
                </Suspense>
                <OrbitControls enablePan={false} autoRotate autoRotateSpeed={1.2} />
              </Canvas>
            </div>

          </motion.div>
        </div>
      </ModelErrorBoundary>
    </section>
  );
}

useGLTF.preload("/models/card1.glb");

