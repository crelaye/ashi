const form=document.getElementById('form');
form.addEventListener('submit',async()=>{
const email=document.getElementById('emai').value;
const password=document.getElementById('pass').value;
const telephone=document.getElementById('phone').value;

const res=await fetch('/updatePass',{
    method:"PUT",
    headers:{
        'Content-type':'application/json'
    },
    body:JSON.stringify({
        email,
        password,
        telephone
    })
})
const resP=await res.json();
if(!res.ok){
    return console.error("Error updating password");
}
document.getElementById("infor").textContent=`${resP.msg}`;
})