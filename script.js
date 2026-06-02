/**
 * @file script.js
 * @description Premium Multi-page 3D Particle Heart Engine for Mukti
 * @architecture Object-Oriented State-Driven Engine
 * @author Debraj Dutta (Codename: The Ghost)
 */

console.clear();

// ১. স্টেট ম্যানেজমেন্ট এবং পেজ রাউটার (State Manager & Router)
const AppStateManager = {
  currentStage: 1,
  
  switchStage(targetStage) {
    const currentActivePage = document.querySelector('.page.active');
    if (currentActivePage) {
      currentActivePage.classList.remove('active');
    }
    
    const nextTargetPage = document.getElementById('page' + targetStage);
    if (nextTargetPage) {
      // প্রফেশনাল মাইক্রো-ডিলে ট্রানজিশন
      setTimeout(() => {
        nextTargetPage.classList.add('active');
        this.currentStage = targetStage;
      }, 80);
    }
  }
};

// গ্লোবাল স্কোপে এক্সপোজ করা হলো HTML থেকে ট্রিগার করার জন্য
window.nextPage = (pageNumber) => AppStateManager.switchStage(pageNumber);


// ২. মূল থ্রি-ডি হার্ট ইঞ্জিন (Core 3D Vector Engine)
class ThreeHeartEngine {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.geometry = null;
    this.vertices = [];
    this.timeline = null;
    this.autoRotateTween = null;
    this.pulseTween = null;
  }

  init() {
    const svgPath = document.querySelector("path");
    if (!svgPath) return;

    this.setupCore();
    this.buildParticleCloud(svgPath);
    this.setupInteractions();
    this.runRenderLoop();
  }

  setupCore() {
    /* SCENE & CAMERA SETUP */
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 5000);
    this.camera.position.set(0, 0, 500); // গ্লোবাল জ্যামিতিক সেন্টার ফোকাস

    /* RENDERER CONFIGURATION */
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // পারফরম্যান্স অপ্টিমাইজেশন
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(this.renderer.domElement);

    /* ORBIT CONTROLS CONFIGURATION */
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.rotateSpeed = 0.7;
    this.controls.enableZoom = false; // প্রফেশনাল লেআউট ধরে রাখার জন্য জুম লক করা হলো
    this.controls.target.set(0, 0, 0);
  }

  buildParticleCloud(path) {
    this.timeline = gsap.timeline({ repeat: -1, yoyo: true });
    const pathLength = path.getTotalLength();
    
    // SVG সেন্টারিং অফসেট কনস্ট্যান্টস
    const svgCenterX = 300;
    const svgCenterY = 276;

    for (let i = 0; i < pathLength; i += 0.2) {
      const point = path.getPointAtLength(i);
      
      // গ্লোবাল ৩ডি স্পেসে অবজেক্ট সেন্টারিং লক
      const vector = new THREE.Vector3(point.x - svgCenterX, -(point.y - svgCenterY), 0);
      
      // ডাইনামিক র্যান্ডম রিয়েল-টাইম নয়েজ
      vector.x += (Math.random() - 0.5) * 18;
      vector.y += (Math.random() - 0.5) * 18;
      vector.z += (Math.random() - 0.5) * 45;
      this.vertices.push(vector);
      
      // কণাগুলোর ইন্টারঅ্যাক্টিভ অ্যাসেম্বলি অ্যানিমেশন
      this.timeline.from(vector, {
          x: 0,
          y: 0,
          z: 0,
          ease: "power2.inOut",
          duration: "random(2.5, 4.5)"
        },
        i * 0.002
      );
    }

    this.geometry = new THREE.BufferGeometry().setFromPoints(this.vertices);
    
    // রোজ-পিঙ্ক নিয়ন গ্লো মেটেরিয়াল
    const particleMaterial = new THREE.PointsMaterial({
      color: 0xff4d73,
      blending: THREE.AdditiveBlending,
      size: 3.2,
      transparent: true,
      opacity: 0.95
    });

    const particleCloud = new THREE.Points(this.geometry, particleMaterial);
    particleCloud.scale.set(0.85, 0.85, 0.85); // প্রফেশনাল ডেসক্লিপ স্কেলিং
    this.scene.add(particleCloud);

    // মেজেস্টিক সুইং এবং অটো-রোটেশন মেথড
    this.autoRotateTween = gsap.fromTo(particleCloud.rotation, { y: -0.15, x: -0.02 }, {
      y: 0.15,
      x: 0.02,
      repeat: -1,
      yoyo: true,
      ease: 'power1.inOut',
      duration: 6
    });

    // ডাইনামিক লাইভ হার্টবিট স্পন্দন (Pulse Effect)
    this.pulseTween = gsap.fromTo(particleMaterial, { size: 2.5, opacity: 0.7 }, {
      size: 3.8,
      opacity: 1,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      duration: 1.2
    });
  }

  setupInteractions() {
    // ইউজার যখনই টাচ করবে, অটো-রোটেশন পজ হবে যাতে নিজের মতো ফ্রিলি ঘোরানো যায়
    this.renderer.domElement.addEventListener('pointerdown', () => {
      if (this.autoRotateTween) this.autoRotateTween.pause();
    });

    // রেসপনসিভ উইন্ডো লিসেনার
    window.addEventListener("resize", () => this.onWindowResize(), false);
  }

  onWindowResize() {
    if (!this.camera || !this.renderer) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  runRenderLoop() {
    const loop = () => {
      requestAnimationFrame(loop);
      
      if (this.controls) this.controls.update();
      if (this.geometry) this.geometry.setFromPoints(this.vertices);
      if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }
    };
    requestAnimationFrame(loop);
  }
}


// ৩. লাইফসাইকেল ইনিশিয়ালাইজার (Engine Lifecycle Trigger)
const initializeApplication = () => {
  const EngineInstance = new ThreeHeartEngine();
  EngineInstance.init();
};

if (document.readyState === "complete" || document.readyState === "interactive") {
  initializeApplication();
} else {
  window.addEventListener("DOMContentLoaded", initializeApplication);
}
