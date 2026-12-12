// ==========================================================
// script.js  -  SEMUA FUNGSI (menu, pesanan, QR, musik)
// Dipanggil dari index.html lewat <script src="script.js"> (paling bawah body)
// Fungsi yang dipanggil tombol di HTML (onclick): tambah(), tampilkanQR(),
// konfirmasiBayar(), aturMusik()
// Alur pesan: 1 klik "+ Pilih" -> tambah()
//             2 isi nomor meja, klik "Pesan Sekarang" -> tampilkanQR()
//             3 klik "Sudah Bayar" -> konfirmasiBayar()
// ==========================================================

// ================= 1. DATA MENU =================
// Nama, harga, dan foto tiap menu. Mau tambah/ubah menu? Edit di sini aja.
// Foto ambil dari Unsplash (butuh internet). Foto lokal: ganti jadi "asssets/nama-foto.jpg"
const menu = [
    { nama: "Kopi Hitam Kapal Api", harga: 3500, gambar: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400" },
    { nama: "Top Coffee Gula Aren", harga: 4500, gambar: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400" },
    { nama: "Es Teh Manis", harga: 5000, gambar: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400" },
    { nama: "Indomie Telor Goreng", harga: 10000, gambar: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400" },
    { nama: "Roti Bakar Coklat Keju", harga: 7000, gambar: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400" },
    { nama: "Pisang Goreng", harga: 4500, gambar: "https://images.unsplash.com/photo-1600093463592-8e36ae95ef56?w=400" }
];

// keranjang = daftar nama menu yang dipilih, total = jumlah harganya
let keranjang = [];
let total = 0;

// ================= 2. MENAMPILKAN MENU KE HTML =================
// Bikin satu kartu per menu, dimasukkan ke <div id="wadahMenu"> di index.html
const wadah = document.getElementById("wadahMenu");
menu.forEach((item, index) => {
    wadah.innerHTML += `
        <div class="kartu">
            <div class="foto"><img src="${item.gambar}" alt="${item.nama}" loading="lazy"></div>
            <div class="info">
                <div>
                    <h4>${item.nama}</h4>
                    <p class="harga">Rp ${item.harga.toLocaleString('id-ID')}</p>
                </div>
                <button onclick="tambah(${index})">+ Pilih</button>
            </div>
        </div>
    `;
});

// ================= UI HELPER =================
// toast() = notif kecil (#toast) | updateFab() = isi tombol melayang (#fab)
function toast(pesan) {
    const t = document.getElementById("toast");
    t.innerText = pesan;
    t.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove("show"), 2800);
}

function updateFab() {
    document.getElementById("fab").classList.toggle("hidden", keranjang.length === 0);
    document.getElementById("fabItem").innerText = keranjang.length + " item";
    document.getElementById("fabTotal").innerText = "Rp " + total.toLocaleString('id-ID');
}

// ================= 3. TAMBAH PESANAN =================
// Dipanggil tombol "+ Pilih". Menambah ke keranjang, #daftarPesanan, dan #totalHarga
function tambah(index) {
    keranjang.push(menu[index].nama);
    total += menu[index].harga;

    const list = document.getElementById("daftarPesanan");
    if (keranjang.length === 1) list.innerHTML = "";
    list.innerHTML += `<li>${menu[index].nama} - Rp ${menu[index].harga.toLocaleString('id-ID')}</li>`;
    list.scrollTop = list.scrollHeight;

    document.getElementById("totalHarga").innerText = "Rp " + total.toLocaleString('id-ID');
    updateFab();
}

// ================= 4. SUARA "TING!" =================
// Bunyi notifikasi kasir (dibuat dari kode, tanpa file mp3). Dipanggil konfirmasiBayar()
function bunyiTing() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1046.5, ctx.currentTime);             // C6
    osc.frequency.setValueAtTime(1567.98, ctx.currentTime + 0.09);     // G6

    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.45);
}

// ================= 5. QR & KONFIRMASI BAYAR =================
// tampilkanQR()     : tombol "Pesan Sekarang". Cek menu & nomor meja, lalu buka #kotakQR
// konfirmasiBayar() : tombol "Sudah Bayar". Bunyi ting, tampil #statusPesanan, lalu kosongkan pesanan
function tampilkanQR() {
    const meja = document.getElementById("nomorMeja").value;

    if (keranjang.length === 0 || meja === "") {
        toast("Pilih menu dan isi nomor meja dulu!");
        return;
    }

    document.getElementById("statusPesanan").classList.add("hidden");
    document.getElementById("tagihanQR").innerText = "Total Bayar: Rp " + total.toLocaleString('id-ID');
    document.getElementById("kotakQR").classList.remove("hidden");
    document.getElementById("kotakQR").scrollIntoView({ behavior: "smooth", block: "center" });
}

function konfirmasiBayar() {
    const meja = document.getElementById("nomorMeja").value;

    document.getElementById("kotakQR").classList.add("hidden");

    bunyiTing();

    // Tampilkan status pesanan + emoji 🎉 (animasi diatur class .animasi-sukses di style.css)
    const status = document.getElementById("statusPesanan");
    status.classList.remove("hidden", "animasi-sukses");
    void status.offsetWidth; // reset animasi kalau user pesan lagi
    status.classList.add("animasi-sukses");

    status.innerHTML = `
        <div>
            <strong>⏳ Pembayaran Diterima - Pesanan Diproses!</strong><br>
            Meja: ${meja} <br>
            Menu: ${keranjang.join(", ")} <br>
            Total: Rp ${total.toLocaleString('id-ID')}
        </div>
        <div class="maskot-lucu">🎉</div>
    `;

    // Reset pesanan & form supaya siap pesan lagi
    keranjang = [];
    total = 0;
    document.getElementById("daftarPesanan").innerHTML = '<li class="kosong">Belum ada pesanan.</li>';
    document.getElementById("totalHarga").innerText = "Rp 0";
    document.getElementById("nomorMeja").value = "";
    updateFab();
}

// ================= 6. MUSIK BACKGROUND =================
// Tombol #btnMusik: putar/jeda <audio id="musik"> (asssets/bgm.mp3). Class .playing = equalizer jalan
function aturMusik() {
    const audio = document.getElementById("musik");
    const btn = document.getElementById("btnMusik");
    const label = document.getElementById("labelMusik");

    if (audio.paused) {
        audio.play();
        label.innerText = "Jeda Musik";
        btn.classList.add("playing");
    } else {
        audio.pause();
        label.innerText = "Putar Musik";
        btn.classList.remove("playing");
    }
}

// ================= 7. EFEK SCROLL & TAHUN FOOTER =================
// Elemen .reveal fade-in saat masuk layar | tahun di footer (#tahun) otomatis
document.getElementById("tahun").innerText = new Date().getFullYear();
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.12 }) : null;
document.querySelectorAll(".reveal").forEach(el => io ? io.observe(el) : el.classList.add("in"));
