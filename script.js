let lastIssued = parseInt(localStorage.getItem('queue_lastIssued')) || 0;
let currentServing = parseInt(localStorage.getItem('queue_currentServing')) || 0;

let stationNameAr = localStorage.getItem('station_nameAr') || 'المحطة المركزية للحافلات';
let stationNameFr = localStorage.getItem('station_nameFr') || 'Station Centrale de Bus';
let stationLogoData = localStorage.getItem('station_logoData') || 'https://cdn-icons-png.flaticon.com/512/3448/3448339.png';
let currentTheme = localStorage.getItem('station_theme') || 'light';

document.body.setAttribute('data-theme', currentTheme);
loadSettingsToUI();
updateScreens();

window.addEventListener('storage', function(e) {
    if(e.key === 'queue_currentServing' || e.key === 'queue_lastIssued' || e.key === 'station_nameAr') {
        updateScreens();
    }
});

function switchView(viewName, btn) {
    document.querySelectorAll('.view-container').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));

    if(viewName === 'customer') {
        document.getElementById('customerView').classList.add('active');
    } else if(viewName === 'screen') {
        document.getElementById('screenView').classList.add('active');
        updateScreens();
    } else if(viewName === 'admin') {
        let isLoggedIn = localStorage.getItem('admin_logged') === 'true';
        if(isLoggedIn) {
            document.getElementById('adminView').classList.add('active');
            updateScreens();
        } else {
            document.getElementById('loginView').classList.add('active');
        }
    }
    if(btn) btn.classList.add('active');
}

function handleLogin() {
    let u = document.getElementById('loginUser').value;
    let p = document.getElementById('loginPass').value;

    if(u === 'admin' && p === 'admin') {
        localStorage.setItem('admin_logged', 'true');
        alert('مرحباً بك أدمين، تم تسجيل الدخول بنجاح!');
        document.getElementById('loginView').classList.remove('active');
        document.getElementById('adminView').classList.add('active');
        updateScreens();
    } else {
        alert('اسم المستخدم أو كلمة المرور غير صحيحة! (استعمل admin في الاثنين)');
    }
}

function logout() {
    localStorage.removeItem('admin_logged');
    switchView('customer', document.querySelector('.nav-btn'));
}

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.body.setAttribute('data-theme', currentTheme);
    localStorage.setItem('station_theme', currentTheme);
}

function takeTicket() {
    lastIssued++;
    localStorage.setItem('queue_lastIssued', lastIssued);

    let now = new Date();
    let dateString = now.toLocaleDateString('ar-MA');
    let timeString = now.toLocaleTimeString('ar-MA', {hour: '2-digit', minute:'2-digit'});

    document.getElementById('ticketLogoDisplay').src = stationLogoData;
    document.getElementById('ticketWatermarkImg').src = stationLogoData;
    document.getElementById('ticketNameAr').textContent = stationNameAr;
    document.getElementById('ticketNameFr').textContent = stationNameFr;
    
    document.getElementById('ticketReceipt').style.display = 'block';
    document.getElementById('displayTicketNum').textContent = String(lastIssued).padStart(3, '0');
    document.getElementById('displayTicketDate').textContent = 'التاريخ: ' + dateString;
    document.getElementById('displayTicketTime').textContent = 'التوقيت: ' + timeString;

    setTimeout(() => { window.print(); }, 2500);
    updateScreens();
}

function nextCustomer() {
    if (currentServing < lastIssued) {
        currentServing++;
        localStorage.setItem('queue_currentServing', currentServing);
        playBeepSound();
        updateScreens();
    } else {
        alert('لا توجد أرقام أخرى في الانتظار حالياً!');
    }
}

function playBeepSound() {
    let ctx = new (window.AudioContext || window.webkitAudioContext)();
    let osc = ctx.createOscillator();
    let gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 600;
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
}

function updateScreens() {
    currentServing = parseInt(localStorage.getItem('queue_currentServing')) || 0;
    lastIssued = parseInt(localStorage.getItem('queue_lastIssued')) || 0;

    let curStr = currentServing === 0 ? '--' : String(currentServing).padStart(3, '0');
    let waitingCount = Math.max(0, lastIssued - currentServing);

    document.getElementById('adminCurrentNum').textContent = curStr;
    document.getElementById('adminStats').textContent = `آخر تذكرة: ${lastIssued} | في الانتظار: ${waitingCount}`;

    document.getElementById('publicCurrentNum').textContent = curStr;
    document.getElementById('publicWaitingStats').textContent = `عدد الأشخاص في الانتظار حالياً: ${waitingCount}`;
    document.getElementById('displayHeaderTitle').textContent = stationNameAr;
}

function saveSettings() {
    stationNameAr = document.getElementById('settingNameAr').value;
    stationNameFr = document.getElementById('settingNameFr').value;

    localStorage.setItem('station_nameAr', stationNameAr);
    localStorage.setItem('station_nameFr', stationNameFr);

    let fileInput = document.getElementById('settingLogoFile');
    if (fileInput.files && fileInput.files[0]) {
        let reader = new FileReader();
        reader.onload = function (e) {
            stationLogoData = e.target.result;
            localStorage.setItem('station_logoData', stationLogoData);
            alert('تم حفظ الإعدادات ورفع الشعار بنجاح! ✨');
            loadSettingsToUI();
        };
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        alert('تم حفظ الإعدادات بنجاح! ✨');
        loadSettingsToUI();
    }
}

function loadSettingsToUI() {
    document.getElementById('viewStationName').textContent = stationNameAr;
    document.getElementById('settingNameAr').value = stationNameAr;
    document.getElementById('settingNameFr').value = stationNameFr;
}

function resetQueue() {
    if(confirm('هل أنت متأكد من تصفير النظام وإعادة الأرقام من الصفر؟')) {
        localStorage.setItem('queue_lastIssued', 0);
        localStorage.setItem('queue_currentServing', 0);
        lastIssued = 0;
        currentServing = 0;
        updateScreens();
        document.getElementById('ticketReceipt').style.display = 'none';
    }
}