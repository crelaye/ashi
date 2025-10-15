document.addEventListener('DOMContentLoaded',async()=>{
    const form=document.getElementById('form');
    form.addEventListener('submit',async (e) => {
        e.preventDefault();
        const pass=document.getElementById('pass').value;
        let res=await fetch('/gepa',{
            method:"POST",
            headers:{
                'Content-Type':'application/json'
            },
            body:JSON.stringify({
                pass
            })
        })
        const resP=await res.json();
        if(!res.ok){
            document.getElementById("infor").textContent='Error in logging in';
            return console.error("Error in logging in");
        }
        localStorage.setItem('tokenGepa',resP.token);
        window.location.href=resP.red;
    })
})
