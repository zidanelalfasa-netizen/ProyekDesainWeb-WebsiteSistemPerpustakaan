
const $ = (id) => document.getElementById(id);
const today = new Date().toISOString().slice(0,10);
const seed = {
  members:[
    {id:"A001",name:"Farel",nis:"1001",kelas:"VIII-A",alamat:"Kota Semarang",telp:"081234567801",date:"2026-01-10"},
    {id:"A002",name:"Udin",nis:"1002",kelas:"VIII-B",alamat:"Demak",telp:"081234567802",date:"2026-01-11"},
    {id:"A003",name:"Siti",nis:"1003",kelas:"IX-A",alamat:"Ungaran",telp:"081234567803",date:"2026-01-12"},
    {id:"A004",name:"Rina",nis:"1004",kelas:"VII-C",alamat:"Kendal",telp:"081234567804",date:"2026-01-13"},
    {id:"A005",name:"Budi",nis:"1005",kelas:"IX-B",alamat:"Semarang",telp:"081234567805",date:"2026-01-14"}
  ],
  books:[
    {id:"B001",title:"Laskar Pelangi",author:"Andrea Hirata",publisher:"Bentang Pustaka",year:2005,stock:5},
    {id:"B002",title:"Bumi",author:"Tere Liye",publisher:"Gramedia",year:2014,stock:4},
    {id:"B003",title:"Negeri 5 Menara",author:"Ahmad Fuadi",publisher:"Gramedia",year:2009,stock:3},
    {id:"B004",title:"Hujan",author:"Tere Liye",publisher:"Gramedia",year:2016,stock:6},
    {id:"B005",title:"Bumi Manusia",author:"Pramoedya Ananta Toer",publisher:"Lentera Dipantara",year:1980,stock:2}
  ],
  loans:[
    {id:"PM001",memberId:"A001",bookId:"B001",date:"2026-10-01",due:"2026-10-08",status:"Dipinjam"},
    {id:"PM002",memberId:"A002",bookId:"B002",date:"2026-10-02",due:"2026-10-09",status:"Dikembalikan",returnDate:"2026-10-08",fine:0},
    {id:"PM003",memberId:"A001",bookId:"B002",date:"2026-10-03",due:"2026-10-10",status:"Dipinjam"},
    {id:"PM004",memberId:"A003",bookId:"B003",date:"2026-10-04",due:"2026-10-11",status:"Dikembalikan",returnDate:"2026-10-10",fine:0},
    {id:"PM005",memberId:"A004",bookId:"B004",date:"2026-10-05",due:"2026-10-12",status:"Dipinjam"}
  ]
};
let data;
try { data = JSON.parse(localStorage.getItem("sipesData")) || structuredClone(seed); } catch(e) { data = structuredClone(seed); }
const memberModal = new bootstrap.Modal($("memberModal"));
const bookModal = new bootstrap.Modal($("bookModal"));
const loanModal = new bootstrap.Modal($("loanModal"));
const detailModal = new bootstrap.Modal($("detailModal"));
const toast = new bootstrap.Toast($("appToast"),{delay:2600});
function save(){localStorage.setItem("sipesData",JSON.stringify(data));renderAll();}
function notify(message){$("toastMessage").textContent=message;toast.show();}
function esc(value){return String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function member(id){return data.members.find(x=>x.id===id);}
function book(id){return data.books.find(x=>x.id===id);}
function nextId(prefix,items){let max=items.reduce((m,x)=>Math.max(m,Number((x.id.match(/\d+/)||[])[0])||0),0);return prefix+String(max+1).padStart(3,"0");}
function emptyRow(cols,msg="Belum ada data."){return `<tr><td colspan="${cols}" class="empty-state"><i class="bi bi-inbox"></i>${msg}</td></tr>`;}
function badge(status){return `<span class="badge-status ${status==="Dipinjam"?"status-active":"status-done"}">${esc(status)}</span>`;}
function renderAll(){renderDashboard();renderMembers();renderBooks();renderLoans();renderReturns();renderReports();}
function renderDashboard(){
 $("statBooks").textContent=data.books.length;$("statMembers").textContent=data.members.length;
 $("statBorrowed").textContent=data.loans.filter(x=>x.status==="Dipinjam").length;
 $("statReturned").textContent=data.loans.filter(x=>x.status==="Dikembalikan").length;
 $("recentTransactions").innerHTML=data.loans.slice().reverse().slice(0,5).map(x=>`<tr><td><b>${esc(x.id)}</b></td><td>${esc(member(x.memberId)?.name||"-")}</td><td>${esc(book(x.bookId)?.title||"-")}</td><td>${badge(x.status)}</td></tr>`).join("")||emptyRow(4);
}
function renderMembers(){
 const q=$("memberSearch").value.toLowerCase();
 const rows=data.members.filter(x=>[x.name,x.nis,x.kelas,x.id].join(" ").toLowerCase().includes(q));
 $("memberCount").textContent=`${rows.length} data anggota`;
 $("memberTable").innerHTML=rows.map(x=>`<tr><td><b>${esc(x.id)}</b></td><td>${esc(x.name)}</td><td>${esc(x.nis)}</td><td>${esc(x.kelas)}</td><td>${esc(x.telp||"-")}</td><td>${esc(x.date)}</td><td><button class="action-btn" title="Edit" onclick="editMember('${x.id}')"><i class="bi bi-pencil"></i></button><button class="action-btn" title="Hapus" onclick="deleteMember('${x.id}')"><i class="bi bi-trash"></i></button></td></tr>`).join("")||emptyRow(7,"Data anggota tidak ditemukan.");
}
function renderBooks(){
 const q=$("bookSearch").value.toLowerCase();
 const rows=data.books.filter(x=>[x.title,x.author,x.publisher,x.id].join(" ").toLowerCase().includes(q));
 $("bookCount").textContent=`${rows.length} data buku`;
 $("bookTable").innerHTML=rows.map(x=>`<tr><td><b>${esc(x.id)}</b></td><td class="fw-semibold">${esc(x.title)}</td><td>${esc(x.author)}</td><td>${esc(x.publisher)}</td><td>${esc(x.year)}</td><td><span class="badge ${x.stock>0?"text-bg-light":"text-bg-danger"}">${x.stock}</span></td><td><button class="action-btn" title="Edit" onclick="editBook('${x.id}')"><i class="bi bi-pencil"></i></button><button class="action-btn" title="Hapus" onclick="deleteBook('${x.id}')"><i class="bi bi-trash"></i></button></td></tr>`).join("")||emptyRow(7,"Data buku tidak ditemukan.");
}
function renderLoans(){
 const q=$("loanSearch").value.toLowerCase(),f=$("loanFilter").value;
 const rows=data.loans.filter(x=>{let text=[x.id,member(x.memberId)?.name,book(x.bookId)?.title].join(" ").toLowerCase();return text.includes(q)&&(!f||x.status===f);});
 $("loanTable").innerHTML=rows.map(x=>`<tr><td><b>${esc(x.id)}</b></td><td>${esc(member(x.memberId)?.name||"-")}</td><td>${esc(book(x.bookId)?.title||"-")}</td><td>${esc(x.date)}</td><td>${esc(x.due)}</td><td>${badge(x.status)}</td><td><button class="action-btn" title="Detail" onclick="showDetail('${x.id}')"><i class="bi bi-eye"></i></button>${x.status==="Dipinjam"?`<button class="action-btn" title="Proses pengembalian" onclick="returnLoan('${x.id}')"><i class="bi bi-check2-circle"></i></button>`:""}</td></tr>`).join("")||emptyRow(7,"Transaksi tidak ditemukan.");
}
function renderReturns(){
 const q=$("returnSearch").value.toLowerCase();
 const rows=data.loans.filter(x=>x.status==="Dikembalikan").filter(x=>[x.id,member(x.memberId)?.name,book(x.bookId)?.title].join(" ").toLowerCase().includes(q));
 $("returnCount").textContent=`${rows.length} pengembalian`;
 $("returnTable").innerHTML=rows.map(x=>`<tr><td><b>PG-${x.id.replace("PM","")}</b></td><td>${esc(x.id)}</td><td>${esc(member(x.memberId)?.name||"-")}</td><td>${esc(book(x.bookId)?.title||"-")}</td><td>${esc(x.returnDate||"-")}</td><td>Rp ${Number(x.fine||0).toLocaleString("id-ID")}</td></tr>`).join("")||emptyRow(6,"Belum ada data pengembalian.");
}
function renderReports(){
 const borrowed=data.loans.filter(x=>x.status==="Dipinjam").length,returned=data.loans.filter(x=>x.status==="Dikembalikan").length,total=data.loans.length||1;
 $("reportBooks").textContent=data.books.length;$("reportMembers").textContent=data.members.length;$("reportLoans").textContent=data.loans.length;
 $("borrowedLabel").textContent=borrowed;$("returnedLabel").textContent=returned;
 $("borrowedBar").style.width=(borrowed/total*100)+"%";$("returnedBar").style.width=(returned/total*100)+"%";
 $("stockReport").innerHTML=data.books.map(x=>`<tr><td class="fw-semibold">${esc(x.title)}</td><td>${esc(x.author)}</td><td>${x.stock}</td></tr>`).join("")||emptyRow(3);
}
function go(page){
 document.querySelectorAll(".page-section").forEach(x=>x.classList.remove("active"));
 $("page-"+page).classList.add("active");
 document.querySelectorAll("#mainNav .nav-link").forEach(x=>x.classList.toggle("active",x.dataset.page===page));
 const names={beranda:"Beranda",anggota:"Data Anggota",buku:"Data Buku",peminjaman:"Peminjaman",pengembalian:"Pengembalian",laporan:"Laporan"};
 $("topTitle").textContent=names[page];history.replaceState(null,"","#"+page);$("sidebar").classList.remove("show");window.scrollTo(0,0);
}
document.querySelectorAll("#mainNav .nav-link").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();go(a.dataset.page);}));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("show"));
$("todayLabel").textContent=new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short",year:"numeric"}).format(new Date());
["memberSearch","bookSearch","loanSearch","returnSearch"].forEach(id=>$(id).addEventListener("input",()=>({memberSearch:renderMembers,bookSearch:renderBooks,loanSearch:renderLoans,returnSearch:renderReturns}[id])()));
$("loanFilter").addEventListener("change",renderLoans);

$("addMemberBtn").onclick=()=>{ $("memberForm").reset();$("memberId").value="";$("memberDate").value=today;$("memberModalTitle").textContent="Tambah Anggota";memberModal.show();};
window.editMember=(id)=>{const x=member(id);if(!x)return;$("memberId").value=x.id;$("memberName").value=x.name;$("memberNis").value=x.nis;$("memberClass").value=x.kelas;$("memberPhone").value=x.telp||"";$("memberAddress").value=x.alamat||"";$("memberDate").value=x.date;$("memberModalTitle").textContent="Edit Anggota";memberModal.show();};
window.deleteMember=(id)=>{if(data.loans.some(x=>x.memberId===id)){notify("Anggota masih memiliki riwayat transaksi dan tidak dapat dihapus.");return;}if(confirm("Yakin ingin menghapus data anggota ini?")){data.members=data.members.filter(x=>x.id!==id);save();notify("Data anggota berhasil dihapus.");}};
$("memberForm").addEventListener("submit",e=>{e.preventDefault();const id=$("memberId").value,nis=$("memberNis").value.trim();if(data.members.some(x=>x.nis===nis&&x.id!==id)){notify("NIS sudah terdaftar.");return;}const obj={id:id||nextId("A",data.members),name:$("memberName").value.trim(),nis,kelas:$("memberClass").value.trim(),telp:$("memberPhone").value.trim(),alamat:$("memberAddress").value.trim(),date:$("memberDate").value};if(id)data.members=data.members.map(x=>x.id===id?obj:x);else data.members.push(obj);save();memberModal.hide();notify("Data anggota berhasil disimpan.");});

$("addBookBtn").onclick=()=>{$("bookForm").reset();$("bookId").value="";$("bookModalTitle").textContent="Tambah Buku";bookModal.show();};
window.editBook=(id)=>{const x=book(id);if(!x)return;$("bookId").value=x.id;$("bookTitle").value=x.title;$("bookAuthor").value=x.author;$("bookPublisher").value=x.publisher;$("bookYear").value=x.year;$("bookStock").value=x.stock;$("bookModalTitle").textContent="Edit Buku";bookModal.show();};
window.deleteBook=(id)=>{if(data.loans.some(x=>x.bookId===id&&x.status==="Dipinjam")){notify("Buku masih dalam transaksi peminjaman.");return;}if(confirm("Yakin ingin menghapus buku ini?")){data.books=data.books.filter(x=>x.id!==id);save();notify("Data buku berhasil dihapus.");}};
$("bookForm").addEventListener("submit",e=>{e.preventDefault();const id=$("bookId").value;const obj={id:id||nextId("B",data.books),title:$("bookTitle").value.trim(),author:$("bookAuthor").value.trim(),publisher:$("bookPublisher").value.trim(),year:Number($("bookYear").value),stock:Number($("bookStock").value)};if(id){const old=book(id);const active=data.loans.filter(x=>x.bookId===id&&x.status==="Dipinjam").length;if(obj.stock<active){notify("Stok tidak boleh lebih kecil dari jumlah buku yang sedang dipinjam.");return;}data.books=data.books.map(x=>x.id===id?obj:x);}else data.books.push(obj);save();bookModal.hide();notify("Data buku berhasil disimpan.");});

$("addLoanBtn").onclick=()=>{if(!data.members.length||!data.books.some(x=>x.stock>0)){notify("Pastikan sudah ada anggota dan buku dengan stok tersedia.");return;}$("loanMember").innerHTML=data.members.map(x=>`<option value="${esc(x.id)}">${esc(x.name)} (${esc(x.kelas)})</option>`).join("");$("loanBook").innerHTML=data.books.filter(x=>x.stock>0).map(x=>`<option value="${esc(x.id)}">${esc(x.title)} - stok ${x.stock}</option>`).join("");$("loanDate").value=today;const due=new Date();due.setDate(due.getDate()+7);$("loanDue").value=due.toISOString().slice(0,10);loanModal.show();};
$("loanForm").addEventListener("submit",e=>{e.preventDefault();const bookId=$("loanBook").value,bookData=book(bookId),date=$("loanDate").value,due=$("loanDue").value;if(!bookData||bookData.stock<1){notify("Stok buku tidak tersedia.");return;}if(due<date){notify("Tanggal kembali tidak boleh sebelum tanggal pinjam.");return;}bookData.stock--;data.loans.push({id:nextId("PM",data.loans),memberId:$("loanMember").value,bookId,date,due,status:"Dipinjam"});save();loanModal.hide();notify("Transaksi peminjaman berhasil disimpan.");});

window.returnLoan=(id)=>{const x=data.loans.find(t=>t.id===id);if(!x||x.status!=="Dipinjam")return;const date=today;const late=Math.max(0,Math.floor((new Date(date)-new Date(x.due))/86400000));const fine=late*1000;if(confirm(`Proses pengembalian buku ini?\nKeterlambatan: ${late} hari\nDenda simulasi: Rp ${fine.toLocaleString("id-ID")}`)){x.status="Dikembalikan";x.returnDate=date;x.fine=fine;const b=book(x.bookId);if(b)b.stock++;save();notify("Buku berhasil dikembalikan.");}};
window.showDetail=(id)=>{const x=data.loans.find(t=>t.id===id);if(!x)return;$("detailContent").innerHTML=`<div class="detail-grid"><div><small>ID Peminjaman</small><b>${esc(x.id)}</b></div><div><small>Status</small><b>${badge(x.status)}</b></div><div><small>Nama Anggota</small><b>${esc(member(x.memberId)?.name||"-")}</b></div><div><small>Buku</small><b>${esc(book(x.bookId)?.title||"-")}</b></div><div><small>Tanggal Pinjam</small><b>${esc(x.date)}</b></div><div><small>Batas Kembali</small><b>${esc(x.due)}</b></div>${x.status==="Dikembalikan"?`<div><small>Tanggal Pengembalian</small><b>${esc(x.returnDate)}</b></div><div><small>Denda</small><b>Rp ${Number(x.fine||0).toLocaleString("id-ID")}</b></div>`:""}</div>`;detailModal.show();};
$("printReport").onclick=()=>{go("laporan");window.print();};
renderAll();
if(location.hash && $("page-"+location.hash.slice(1)))go(location.hash.slice(1));
