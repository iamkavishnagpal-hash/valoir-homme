/**
 * VALOIR // HOMME — 3D Interactive Garment Atelier Engine
 * Built with Three.js (r128)
 * Architectural Procedural Couture Silhouette with Dynamic Vertex Simulation
 */

class GarmentAtelier {
  constructor(canvasContainerId) {
    this.container = document.getElementById(canvasContainerId);
    if (!this.container) return;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.garmentGroup = null;
    this.mainMesh = null;
    this.wireframeMesh = null;
    this.lights = {};
    
    this.isDragging = false;
    this.autoRotate = true;
    this.previousMousePosition = { x: 0, y: 0 };
    this.rotationVelocity = { x: 0.002, y: 0.005 };
    this.targetRotation = { x: 0.1, y: 0.4 };
    this.currentRotation = { x: 0.1, y: 0.4 };

    // Material definitions
    this.materials = {
      obsidian: new THREE.MeshStandardMaterial({
        color: 0x141418,
        roughness: 0.58,
        metalness: 0.18,
        bumpScale: 0.05,
        wireframe: false
      }),
      cashmere: new THREE.MeshStandardMaterial({
        color: 0x0a0a0c,
        roughness: 0.85,
        metalness: 0.05,
        wireframe: false
      }),
      titanium: new THREE.MeshStandardMaterial({
        color: 0x7a8288,
        roughness: 0.32,
        metalness: 0.88,
        wireframe: false
      }),
      dune: new THREE.MeshStandardMaterial({
        color: 0x5a4a3a,
        roughness: 0.45,
        metalness: 0.22,
        wireframe: false
      })
    };

    this.currentMaterialKey = 'obsidian';
    this.isWireframeMode = false;
    this.clock = new THREE.Clock();

    this.init();
  }

  init() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x050507, 0.08);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 0.5, 4.2);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.35;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.domElement.id = 'three-viewport';
    this.container.appendChild(this.renderer.domElement);

    this.setupLighting();
    this.buildCoutureGarment();
    this.setupEvents();
    this.animate();
  }

  setupLighting() {
    this.lights.ambient = new THREE.AmbientLight(0xfff7ee, 0.6);
    this.scene.add(this.lights.ambient);

    this.lights.key = new THREE.DirectionalLight(0xffeedd, 2.4);
    this.lights.key.position.set(3, 4, 3);
    this.lights.key.castShadow = true;
    this.scene.add(this.lights.key);

    this.lights.rim = new THREE.DirectionalLight(0x8faec7, 2.8);
    this.lights.rim.position.set(-3, 2, -3);
    this.scene.add(this.lights.rim);

    this.lights.point = new THREE.PointLight(0xc9bda8, 1.2, 10);
    this.lights.point.position.set(0, 2, 2);
    this.scene.add(this.lights.point);
  }

  buildCoutureGarment() {
    this.garmentGroup = new THREE.Group();

    const coatGeometry = new THREE.CylinderGeometry(0.85, 1.25, 2.6, 64, 48, true);
    const pos = coatGeometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      let x = pos.getX(i);
      let z = pos.getZ(i);

      if (y > 0.8) {
        const shoulderWiden = (y - 0.8) * 0.75;
        x *= (1 + shoulderWiden);
      }
      if (y > -0.2 && y < 0.6) {
        const waistRatio = 1 - Math.sin((y + 0.2) / 0.8 * Math.PI) * 0.15;
        x *= waistRatio;
        z *= waistRatio;
      }
      if (y < -0.2) {
        const flare = (-y) * 0.25;
        x *= (1 + flare);
        z *= (1 + flare * 0.8);
      }

      pos.setXYZ(i, x, y, z);
    }
    coatGeometry.computeVertexNormals();

    this.mainMesh = new THREE.Mesh(coatGeometry, this.materials[this.currentMaterialKey]);
    this.mainMesh.castShadow = true;
    this.mainMesh.receiveShadow = true;
    this.garmentGroup.add(this.mainMesh);

    const lapelGeo = new THREE.TorusGeometry(0.9, 0.08, 16, 64, Math.PI * 0.85);
    const lapelMesh = new THREE.Mesh(lapelGeo, this.materials[this.currentMaterialKey]);
    lapelMesh.position.set(0, 0.7, 0.35);
    lapelMesh.rotation.x = Math.PI * 0.35;
    lapelMesh.rotation.z = Math.PI;
    this.garmentGroup.add(lapelMesh);

    const claspGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.35, 16);
    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xeeeeee,
      metalness: 0.95,
      roughness: 0.15
    });
    const claspMesh = new THREE.Mesh(claspGeo, silverMat);
    claspMesh.position.set(0.15, 0.15, 0.95);
    claspMesh.rotation.z = Math.PI / 2;
    this.garmentGroup.add(claspMesh);

    const pedestalGeo = new THREE.CylinderGeometry(1.6, 1.8, 0.08, 48);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x0c0c10,
      roughness: 0.9,
      metalness: 0.1
    });
    const pedestalMesh = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestalMesh.position.y = -1.35;
    pedestalMesh.receiveShadow = true;
    this.garmentGroup.add(pedestalMesh);

    this.scene.add(this.garmentGroup);
  }

  setMaterial(key) {
    if (!this.materials[key]) return;
    this.currentMaterialKey = key;
    const targetMat = this.materials[key];
    targetMat.wireframe = this.isWireframeMode;
    this.mainMesh.material = targetMat;
    
    const hudMatName = document.getElementById('hud-current-mat');
    if (hudMatName) hudMatName.textContent = key.toUpperCase();
  }

  toggleWireframe() {
    this.isWireframeMode = !this.isWireframeMode;
    this.mainMesh.material.wireframe = this.isWireframeMode;
    return this.isWireframeMode;
  }

  setLightingPreset(preset) {
    if (preset === 'noir') {
      this.lights.key.color.setHex(0xffeedd);
      this.lights.key.intensity = 2.2;
      this.lights.rim.intensity = 1.4;
      this.lights.ambient.intensity = 0.3;
    } else if (preset === 'runway') {
      this.lights.key.color.setHex(0xffffff);
      this.lights.key.intensity = 3.2;
      this.lights.rim.intensity = 3.5;
      this.lights.ambient.intensity = 0.7;
    } else if (preset === 'titanium') {
      this.lights.key.color.setHex(0x9fc5e8);
      this.lights.key.intensity = 2.0;
      this.lights.rim.color.setHex(0xffd59e);
      this.lights.rim.intensity = 3.8;
      this.lights.ambient.intensity = 0.4;
    }
  }

  resetView() {
    this.targetRotation.x = 0.1;
    this.targetRotation.y = 0.4;
    this.camera.position.set(0, 0.5, 4.2);
  }

  setupEvents() {
    const el = this.renderer.domElement;

    const onPointerDown = (e) => {
      this.isDragging = true;
      this.autoRotate = false;
      this.previousMousePosition = {
        x: e.clientX || (e.touches && e.touches[0].clientX) || 0,
        y: e.clientY || (e.touches && e.touches[0].clientY) || 0
      };
    };

    const onPointerMove = (e) => {
      if (!this.isDragging) return;

      const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;

      const deltaX = clientX - this.previousMousePosition.x;
      const deltaY = clientY - this.previousMousePosition.y;

      this.targetRotation.y += deltaX * 0.007;
      this.targetRotation.x += deltaY * 0.007;
      this.targetRotation.x = Math.max(-0.4, Math.min(0.4, this.targetRotation.x));

      this.previousMousePosition = { x: clientX, y: clientY };
    };

    const onPointerUp = () => {
      this.isDragging = false;
    };

    el.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    el.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.camera.position.z += e.deltaY * 0.003;
      this.camera.position.z = Math.max(2.8, Math.min(5.5, this.camera.position.z));
    }, { passive: false });

    window.addEventListener('resize', () => {
      if (!this.container || !this.renderer || !this.camera) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));
    const time = this.clock.getElapsedTime();

    if (this.autoRotate) {
      this.targetRotation.y += 0.004;
    }

    this.currentRotation.x += (this.targetRotation.x - this.currentRotation.x) * 0.08;
    this.currentRotation.y += (this.targetRotation.y - this.currentRotation.y) * 0.08;

    if (this.garmentGroup) {
      this.garmentGroup.rotation.x = this.currentRotation.x;
      this.garmentGroup.rotation.y = this.currentRotation.y;
      this.garmentGroup.position.y = Math.sin(time * 1.5) * 0.04;
    }

    if (this.mainMesh && !this.isWireframeMode) {
      const pos = this.mainMesh.geometry.attributes.position;
      const waveSpeed = time * 2.2;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        if (y < 0.2) {
          const origX = pos.getX(i);
          const ripple = Math.sin(waveSpeed + y * 4.0) * 0.0025;
          pos.setX(i, origX + ripple);
        }
      }
      this.mainMesh.geometry.attributes.position.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.GarmentAtelier = GarmentAtelier;
