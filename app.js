const cfg = window.VIEYD_CONFIG || {};
const configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
  !cfg.SUPABASE_URL.startsWith("ISI_") && !cfg.SUPABASE_ANON_KEY.startsWith("ISI_");
const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

let db = null, session = null, videos = [];
if (configured && window.supabase) {
  db = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  db.auth.getSession().then(({data}) => { session = data.session; updateAdminUI(); });
  db.auth.onAuthStateChange((_event, s) => { session = s; updateAdminUI(); });
} else {
  $("notice").textContent = "Website belum disambungkan ke database. Ikuti panduan SETUP.md untuk mengaktifkannya.";
}

function updateAdminUI() {
  $("loginForm").classList.toggle("hidden", !!session);
  $("uploadForm").classList.toggle("hidden", !session);
  $("logoutBtn").classList.toggle("hidden", !session);
}
$("adminToggle").addEventListener("click", () => $("adminPanel").classList.toggle("hidden"));
$("logoutBtn").addEventListener("click", async () => { await db.auth.signOut(); });
$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const {error} = await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});
  $("notice").textContent = error ? "Login gagal: " + error.message : "Login berhasil.";
});
$("uploadForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const file = $("videoFile").files[0], title = $("videoTitle").value.trim();
  if (!file || !file.type.startsWith("video/")) { setStatus("Pilih file video yang valid.", true); return; }
  const maxBytes = 50 * 1024 * 1024;
  if (file.size > maxBytes) { setStatus("File melebihi batas awal 50 MB. Lihat SETUP.md untuk batas dan opsi kompresi.", true); return; }
  setStatus("Sedang upload...");
  const id = crypto.randomUUID();
  const ext = (file.name.split(".").pop() || "mp4").replace(/[^a-zA-Z0-9]/g,"").slice(0,8) || "mp4";
  const path = `${id}.${ext}`;
  const {error:storageError} = await db.storage.from("videos").upload(path,file,{contentType:file.type,upsert:false});
  if (storageError) { setStatus("Upload gagal: " + storageError.message, true); return; }
  const {error:rowError} = await db.from("videos").insert({id,title,storage_path:path});
  if (rowError) {
    await db.storage.from("videos").remove([path]);
    setStatus("Gagal menyimpan data video: " + rowError.message, true); return;
  }
  $("uploadForm").reset();
  setStatus("Video berhasil diupload. Link video sudah dibuat.", false, true);
  await loadVideos();
  openVideo(id);
});
function setStatus(msg, error=false, ok=false) {
  const el=$("uploadStatus"); el.textContent=msg; el.className="status"+(error?" error":ok?" ok":"");
}
async function loadVideos() {
  if (!db) { $("videoGrid").innerHTML = "<p class='muted'>Sambungkan Supabase untuk menampilkan video.</p>"; return; }
  const {data,error} = await db.from("videos").select("id,title,storage_path,created_at").order("created_at",{ascending:false});
  if (error) { $("videoGrid").textContent = "Gagal memuat video: " + error.message; return; }
  videos = data || [];
  $("videoCount").textContent = `${videos.length} video`;
  $("videoGrid").replaceChildren();
  if (!videos.length) { $("videoGrid").innerHTML="<p class='muted'>Belum ada video. Video yang diupload admin akan muncul di sini.</p>"; return; }
  videos.forEach(v => {
    const card=document.createElement("article"); card.className="video-card"; card.tabIndex=0;
    const thumb=document.createElement("div"); thumb.className="thumb"; thumb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z" fill="currentColor" stroke="none"/></svg>';
    const h=document.createElement("h3"); h.textContent=v.title;
    const p=document.createElement("p"); p.textContent=new Date(v.created_at).toLocaleDateString("id-ID");
    card.append(thumb,h,p); card.addEventListener("click",()=>openVideo(v.id));
    card.addEventListener("keydown",e=>{if(e.key==="Enter")openVideo(v.id)});
    $("videoGrid").append(card);
  });
  const wanted = new URLSearchParams(location.search).get("v");
  if (wanted) openVideo(wanted);
}
function openVideo(id) {
  const v=videos.find(x=>x.id===id); if(!v) return;
  const {data}=db.storage.from("videos").getPublicUrl(v.storage_path);
  $("player").src=data.publicUrl; $("watchTitle").textContent=v.title;
  const url=new URL(location.href); url.searchParams.set("v",id);
  $("shareLink").value=url.toString();
  $("watchSection").classList.remove("hidden"); $("librarySection").classList.add("hidden");
  window.scrollTo({top:0,behavior:"smooth"});
}
$("backBtn").addEventListener("click",()=>{ $("player").pause(); $("player").removeAttribute("src"); $("watchSection").classList.add("hidden"); $("librarySection").classList.remove("hidden"); history.replaceState({}, "", location.pathname); });
$("copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("shareLink").value);$("copyBtn").textContent="Tersalin!";}catch{$("shareLink").select();document.execCommand("copy");$("copyBtn").textContent="Tersalin!";}});
loadVideos();