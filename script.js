// ==========================================
// script.js - هدية رقمية لشروكتي (النسخة النهائية)
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // ---------- عناصر HTML ----------
    const startScreen = document.getElementById('start-screen');
    const mainContent = document.getElementById('main-content');
    const threeContainer = document.getElementById('three-container');
    const catImage = document.getElementById('cat-image');
    const passwordInput = document.getElementById('password-input');
    const submitBtn = document.getElementById('password-submit');
    const errorMsg = document.getElementById('password-error');
    const questionPopup = document.getElementById('question-popup');
    const yesBtn = document.getElementById('yes-btn');
    const noBtn = document.getElementById('no-btn');
    const questionMessage = document.getElementById('question-message');
    const envelopeGame = document.getElementById('envelope-game');
    const envelopeContainer = document.getElementById('envelope-container');
    const envelope = document.getElementById('envelope');
    const arrow = document.getElementById('arrow');
    const arrowText = document.getElementById('arrow-text');
    const storyContainer = document.getElementById('story-container');
    const storyTextDiv = document.getElementById('story-text');
    const closeEnvelopeBtn = document.getElementById('close-envelope');
    const stopMusicBtn = document.getElementById('stop-music-btn');

    // ---------- متغيرات عامة ----------
    const correctPassword = "زوجتي";
    let threeInitialized = false;
    let scene, camera, renderer, heartParticles, stars, gem, petals;
    let time = 0;
    let songAudio = null;
    let isSongPlaying = false;
    let isMusicStopped = false;
    let raycaster, mouse;
    let questionShown = false;
    let typewriterInterval = null;
    let isDragging = false;
    let offsetX, offsetY;
    let isEnvelopeOpened = false;

    // ---------- رسالة التهنئة النهائية ----------
    const finalMessage = `إلى النور الذي أضاء حياتي زوجتي وحبيبتي ❤️
في مثل هذا اليوم أبدع الله في خلق هذه الجميلة لتكون النور الوحيد الذي يُنير دربي مهما مرت السنين وتعاقبت الأيام يبقى حبي لكِ ثابتاً لا يتغير بل ينمو ويزداد مع كل عام تكبرين فيه وتُزهرين أكثر
كل سنة وأنتِ عيدي وكل سنة وأنتِ حياتي وسر سعادتي أنتِ لستِ فقط زوجتي بل أنتِ دلوعتي وبنوتي وتوأم روحي أنتِ أم بحر الغالية وماتيلدا تبعي التي تملأ دنيتي فرحاً وحياة
وكما يقول الشاعر 
كل عامٍ وأنتِ حبيبتي
أقولها لكِ عندما تدق الساعة منتصف الليل
وتغرق السنة الماضية في مياه أحزاني
كل عامٍ وأنتِ نبض قلبي وأجمل أقداري
لقد انتهى عامٌ أحببتك فيه بكل جوارحي وسيبدأ عامٌ جديد سأعشقك فيه للأبد يا نور عيوني أسأل الله أن يجعله عام خير وسعادة يجمعنا معاً وأن لا يحرمني منكِ أبداً ولا من ضحكتكِ التي ترد الروح ولا حتى من نكدك اللذيذ الذي أُحبه 😏❤️
كل عام وأنتِ أجمل صدفة وأغلى رزق في عمري 🎂🎉`;

    // ---------- وظائف الصوت والقط ----------
    function playMeowSound() {
        const audio = new Audio('meow.mp3');
        audio.play().catch(err => console.log("الصوت لم يعمل:", err));
    }

    function showSadCatAndMeow() {
        playMeowSound();
        catImage.src = 'images/samam_sad.jpg';
        setTimeout(() => {
            catImage.src = 'images/samam.jpg';
        }, 2500);
    }

    // ---------- وظائف Three.js ----------
    function createHeartParticleSystem(THREE) {
        const particleCount = 10000;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
            const t = Math.random() * Math.PI * 2;
            const xRaw = 16 * Math.pow(Math.sin(t), 3);
            const yRaw = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t);
            const scale = 0.12;
            const x = xRaw * scale;
            const y = yRaw * scale;
            const z = (Math.random() - 0.5) * 1.4;
            positions[i*3] = x;
            positions[i*3+1] = y;
            positions[i*3+2] = z;
            const colorType = Math.random();
            let r, g, b;
            if (colorType < 0.6) {
                r = 1.0; g = 0.4 + Math.random()*0.3; b = 0.6 + Math.random()*0.3;
            } else if (colorType < 0.8) {
                r = 1.0; g = 0.2; b = 0.4;
            } else {
                r = 1.0; g = 0.8; b = 0.9;
            }
            colors[i*3] = r; colors[i*3+1] = g; colors[i*3+2] = b;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const material = new THREE.PointsMaterial({
            size: 0.07,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true,
            opacity: 0.95
        });
        return new THREE.Points(geometry, material);
    }

    function createGem(THREE) {
        const geometry = new THREE.DodecahedronGeometry(0.4, 0);
        const material = new THREE.MeshStandardMaterial({
            color: 0xff77aa,
            emissive: 0x551133,
            metalness: 0.9,
            roughness: 0.2,
            transparent: true,
            opacity: 0.85
        });
        const gemMesh = new THREE.Mesh(geometry, material);
        gemMesh.position.set(0, 0.15, 0.35);
        return gemMesh;
    }

    function createPetals(THREE) {
        const petalCount = 600;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(petalCount * 3);
        const colors = new Float32Array(petalCount * 3);
        for (let i = 0; i < petalCount; i++) {
            const radius = 1.2 + Math.random() * 1.5;
            const angle = Math.random() * Math.PI * 2;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const y = (Math.random() - 0.5) * 2.5;
            positions[i*3] = x; positions[i*3+1] = y; positions[i*3+2] = z;
            colors[i*3] = 1.0;
            colors[i*3+1] = 0.5 + Math.random() * 0.4;
            colors[i*3+2] = 0.7 + Math.random() * 0.3;
        }
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const material = new THREE.PointsMaterial({
            size: 0.05,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true,
            opacity: 0.6
        });
        return new THREE.Points(geometry, material);
    }

    function createStars(THREE) {
        const starsGeometry = new THREE.BufferGeometry();
        const starsCount = 2000;
        const starsPositions = new Float32Array(starsCount * 3);
        const starsColors = new Float32Array(starsCount * 3);
        for (let i = 0; i < starsCount; i++) {
            starsPositions[i*3] = (Math.random() - 0.5) * 200;
            starsPositions[i*3+1] = (Math.random() - 0.5) * 100;
            starsPositions[i*3+2] = (Math.random() - 0.5) * 80 - 40;
            const isPink = Math.random() > 0.7;
            if (isPink) {
                starsColors[i*3] = 1.0;
                starsColors[i*3+1] = 0.6;
                starsColors[i*3+2] = 0.8;
            } else {
                starsColors[i*3] = 1.0;
                starsColors[i*3+1] = 1.0;
                starsColors[i*3+2] = 1.0;
            }
        }
        starsGeometry.setAttribute('position', new THREE.BufferAttribute(starsPositions, 3));
        starsGeometry.setAttribute('color', new THREE.BufferAttribute(starsColors, 3));
        const starsMaterial = new THREE.PointsMaterial({
            size: 0.12,
            vertexColors: true,
            transparent: true,
            opacity: 0.8
        });
        return new THREE.Points(starsGeometry, starsMaterial);
    }

    // ---------- تشغيل الموسيقى وإيقافها ----------
    function playSong() {
        if (!songAudio) {
            songAudio = new Audio('amr_diab_song.mp3');
            songAudio.loop = false;
            songAudio.addEventListener('ended', () => {
                isSongPlaying = false;
                stopMusicBtn.style.display = 'none';
                stopMusicBtn.innerHTML = "🔇 إيقاف الموسيقى";
                isMusicStopped = false;
            });
        }
        if (isSongPlaying) return;
        if (isMusicStopped && songAudio.paused) {
            songAudio.play().then(() => {
                isSongPlaying = true;
                isMusicStopped = false;
                showFloatingMessage("🎵 استئناف الموسيقى 🎵");
                stopMusicBtn.innerHTML = "🔇 إيقاف الموسيقى";
            }).catch(err => console.error(err));
            return;
        }
        songAudio.play().then(() => {
            isSongPlaying = true;
            isMusicStopped = false;
            stopMusicBtn.style.display = 'flex';
            stopMusicBtn.innerHTML = "🔇 إيقاف الموسيقى";
            showFloatingMessage("🎵 ♪ الأغنية تعمل الآن ♪ 🎵");
        }).catch(err => {
            console.error("خطأ في الأغنية:", err);
            showFloatingMessage("❌ لم يتم تشغيل الأغنية، تأكد من الملف");
        });
    }

    function stopMusic() {
        if (songAudio && isSongPlaying) {
            songAudio.pause();
            isSongPlaying = false;
            isMusicStopped = true;
            showFloatingMessage("⏸ تم إيقاف الموسيقى مؤقتاً");
            stopMusicBtn.innerHTML = "▶️ تشغيل الموسيقى";
        } else if (songAudio && isMusicStopped && songAudio.paused) {
            songAudio.play().then(() => {
                isSongPlaying = true;
                isMusicStopped = false;
                showFloatingMessage("🎵 استئناف الموسيقى 🎵");
                stopMusicBtn.innerHTML = "🔇 إيقاف الموسيقى";
            }).catch(err => console.error(err));
        }
    }

    function showFloatingMessage(text) {
        let msgDiv = document.getElementById('floating-message');
        if (!msgDiv) {
            msgDiv = document.createElement('div');
            msgDiv.id = 'floating-message';
            document.body.appendChild(msgDiv);
        }
        msgDiv.textContent = text;
        msgDiv.style.display = 'block';
        setTimeout(() => { msgDiv.style.display = 'none'; }, 2500);
    }

    // ---------- نافذة السؤال الجانبية ----------
    function showQuestionPopup() {
        if (questionShown) return;
        questionShown = true;
        questionPopup.style.display = 'block';
        questionMessage.textContent = '';
        noBtn.style.position = 'relative';
        noBtn.style.left = 'auto';
        noBtn.style.top = 'auto';
    }

    // وظيفة هروب زر "لا"
    function escapeNoButton() {
        const container = document.querySelector('.buttons-container');
        const btnRect = noBtn.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        const maxX = Math.max(0, containerRect.width - btnRect.width - 10);
        const maxY = Math.max(0, containerRect.height - btnRect.height - 10);
        const newLeft = Math.random() * maxX;
        const newTop = Math.random() * maxY;
        noBtn.style.position = 'absolute';
        noBtn.style.left = newLeft + 'px';
        noBtn.style.top = newTop + 'px';
    }

    function onYes() {
        questionPopup.style.display = 'none';
        // إظهار واجهة المغلف والسهم
        envelopeGame.style.display = 'flex';
        // إعادة تعيين المغلف
        envelope.style.transform = 'scale(1) rotate(0deg)';
        envelope.style.opacity = '1';
        envelopeContainer.style.display = 'flex';
        storyContainer.style.display = 'none';
        isEnvelopeOpened = false;
        // إعادة تعيين السهم
        arrow.style.left = '50%';
        arrow.style.top = '80%';
        arrow.style.transform = 'translate(-50%, -50%)';
        arrow.style.display = 'block';
        arrowText.style.display = 'block';
        // بدء لعبة السحب
        initEnvelopeGame();
    }

    function onNo() {
        escapeNoButton();
        // لا رسالة
    }

    // ---------- لعبة المغلف (السحب والإفلات) ----------
    function initEnvelopeGame() {
        let dragActive = false;
        let offsetX, offsetY;

        function startDrag(e) {
            if (isEnvelopeOpened) return;
            e.preventDefault();
            dragActive = true;
            const touch = e.touches ? e.touches[0] : e;
            const rect = arrow.getBoundingClientRect();
            offsetX = touch.clientX - rect.left;
            offsetY = touch.clientY - rect.top;
            arrow.style.cursor = 'grabbing';
        }

        function moveDrag(e) {
            if (!dragActive || isEnvelopeOpened) return;
            e.preventDefault();
            const touch = e.touches ? e.touches[0] : e;
            const containerRect = envelopeContainer.getBoundingClientRect();
            let newX = touch.clientX - containerRect.left - offsetX;
            let newY = touch.clientY - containerRect.top - offsetY;
            // حدود السحب
            newX = Math.max(0, Math.min(newX, containerRect.width - arrow.offsetWidth));
            newY = Math.max(0, Math.min(newY, containerRect.height - arrow.offsetHeight));
            arrow.style.left = newX + 'px';
            arrow.style.top = newY + 'px';
        }

        function endDrag(e) {
            if (!dragActive || isEnvelopeOpened) {
                dragActive = false;
                return;
            }
            dragActive = false;
            arrow.style.cursor = 'grab';
            // التحقق مما إذا كان السهم فوق المغلف
            const arrowRect = arrow.getBoundingClientRect();
            const envelopeRect = envelope.getBoundingClientRect();
            const centerArrowX = arrowRect.left + arrowRect.width / 2;
            const centerArrowY = arrowRect.top + arrowRect.height / 2;
            if (centerArrowX > envelopeRect.left && centerArrowX < envelopeRect.right &&
                centerArrowY > envelopeRect.top && centerArrowY < envelopeRect.bottom) {
                // إطلاق السهم وفتح المغلف
                openEnvelope();
            } else {
                // إعادة السهم إلى موقعه
                arrow.style.left = '50%';
                arrow.style.top = '80%';
                arrow.style.transform = 'translate(-50%, -50%)';
            }
        }

        // أحداث الماوس
        arrow.addEventListener('mousedown', startDrag);
        document.addEventListener('mousemove', moveDrag);
        document.addEventListener('mouseup', endDrag);
        // أحداث اللمس
        arrow.addEventListener('touchstart', startDrag, { passive: false });
        document.addEventListener('touchmove', moveDrag, { passive: false });
        document.addEventListener('touchend', endDrag);
    }

    function openEnvelope() {
        if (isEnvelopeOpened) return;
        isEnvelopeOpened = true;
        // تأثير فتح المغلف
        envelope.style.transform = 'scale(1.2) rotate(10deg)';
        envelope.style.transition = '0.4s';
        setTimeout(() => {
            envelope.style.transform = 'scale(0) rotate(20deg)';
            envelope.style.opacity = '0';
        }, 400);
        setTimeout(() => {
            envelopeContainer.style.display = 'none';
            // إظهار القصة
            storyContainer.style.display = 'block';
            typeWriterEffect(finalMessage, storyTextDiv, 30);
            // تشغيل موسيقى خفيفة أو تأثير
        }, 700);
    }

    // ---------- تأثير الآلة الكاتبة ----------
    function typeWriterEffect(text, element, speed = 30) {
        let i = 0;
        element.innerHTML = '';
        if (typewriterInterval) clearInterval(typewriterInterval);
        function type() {
            if (i < text.length) {
                element.innerHTML += text.charAt(i);
                i++;
                element.scrollTop = element.scrollHeight;
            } else {
                clearInterval(typewriterInterval);
                typewriterInterval = null;
                const cursor = document.querySelector('.story-cursor');
                if (cursor) cursor.style.opacity = '0';
            }
        }
        typewriterInterval = setInterval(type, speed);
    }

    // ---------- تهيئة المشهد ثلاثي الأبعاد ----------
    async function initThree() {
        if (threeInitialized) return;
        threeInitialized = true;
        const THREE = await import('three');

        const width = threeContainer.clientWidth;
        const height = threeContainer.clientHeight;

        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x110022);
        scene.fog = new THREE.FogExp2(0x110022, 0.008);

        let cameraDistance = 6;
        if (width < 768) cameraDistance = 8.5;
        else if (width < 1024) cameraDistance = 7;

        camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        camera.position.set(0, 1.2, cameraDistance);

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        threeContainer.appendChild(renderer.domElement);

        // الإضاءة
        const ambientLight = new THREE.AmbientLight(0x332244);
        scene.add(ambientLight);
        const mainLight = new THREE.DirectionalLight(0xffaacc, 1.2);
        mainLight.position.set(2, 3, 4);
        scene.add(mainLight);
        const pinkLight = new THREE.PointLight(0xff44aa, 0.9);
        pinkLight.position.set(0, 1.5, 2);
        scene.add(pinkLight);
        const fillLight = new THREE.PointLight(0x88aaff, 0.4);
        fillLight.position.set(1, 1, 2);
        scene.add(fillLight);
        const backLight = new THREE.PointLight(0xff66cc, 0.6);
        backLight.position.set(0, 1, -3);
        scene.add(backLight);

        stars = createStars(THREE);
        scene.add(stars);
        heartParticles = createHeartParticleSystem(THREE);
        scene.add(heartParticles);
        gem = createGem(THREE);
        scene.add(gem);
        petals = createPetals(THREE);
        scene.add(petals);

        raycaster = new THREE.Raycaster();
        mouse = new THREE.Vector2();
        renderer.domElement.addEventListener('click', onClick, false);

        function animate() {
            requestAnimationFrame(animate);
            time += 0.016;

            heartParticles.rotation.y = time * 0.15;
            heartParticles.rotation.x = Math.sin(time * 0.2) * 0.05;
            heartParticles.rotation.z = Math.cos(time * 0.3) * 0.03;
            const beat = 0.06 + Math.sin(time * 8) * 0.015;
            heartParticles.material.size = beat;

            gem.rotation.y = time * 0.15;
            gem.rotation.x = Math.sin(time * 0.5) * 0.1;
            gem.rotation.z = Math.cos(time * 0.7) * 0.05;
            gem.position.y = 0.15 + Math.sin(time * 4) * 0.02;

            petals.rotation.y = time * 0.05;
            petals.rotation.x = Math.sin(time * 0.1) * 0.1;

            stars.rotation.y += 0.0003;
            stars.rotation.x += 0.0002;

            camera.position.x = Math.sin(time * 0.1) * 0.2;
            camera.position.y = 1.2 + Math.sin(time * 0.4) * 0.05;
            camera.lookAt(0, 0.5, 0);

            renderer.render(scene, camera);
        }
        animate();

        window.addEventListener('resize', () => {
            const newWidth = threeContainer.clientWidth;
            const newHeight = threeContainer.clientHeight;
            camera.aspect = newWidth / newHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(newWidth, newHeight);
            let newDist = 6;
            if (newWidth < 768) newDist = 8.5;
            else if (newWidth < 1024) newDist = 7;
            camera.position.z = newDist;
        });

        // إظهار نافذة السؤال بعد 2 ثانية
        setTimeout(() => {
            showQuestionPopup();
        }, 2000);
    }

    // النقر على الجوهرة
    function onClick(event) {
        if (!gem || !camera || !renderer) return;
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(gem, true);
        if (intersects.length > 0) {
            playSong();
            const originalEmissive = gem.material.emissiveIntensity;
            gem.material.emissiveIntensity = 0.8;
            setTimeout(() => { gem.material.emissiveIntensity = originalEmissive; }, 200);
            heartParticles.material.color.setHex(0xff88aa);
            setTimeout(() => { heartParticles.material.color.setHex(0xffffff); }, 300);
        }
    }

    // ---------- التحقق من كلمة السر ----------
    function checkPassword() {
        const entered = passwordInput.value.trim();
        if (entered === correctPassword) {
            startScreen.style.display = 'none';
            mainContent.style.display = 'block';
            errorMsg.textContent = '';
            initThree();
        } else {
            errorMsg.textContent = '❌ كلمة سر خاطئة! حاول مرة أخرى.';
            showSadCatAndMeow();
            passwordInput.value = '';
        }
    }

    // ---------- ربط الأحداث ----------
    submitBtn.addEventListener('click', checkPassword);
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkPassword();
    });
    yesBtn.addEventListener('click', onYes);
    noBtn.addEventListener('mouseenter', onNo);
    // زر "لا" يهرب عند hover (mouseenter)
    closeEnvelopeBtn.addEventListener('click', () => {
        envelopeGame.style.display = 'none';
    });
    stopMusicBtn.addEventListener('click', stopMusic);

    // إذا تم إغلاق نافذة المغلف، نعاود إظهارها عند الضغط على "نعم" لاحقاً
});