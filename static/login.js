        const form=document.getElementById('form');
        form.addEventListener('submit',async(e)=>{
        e.preventDefault();
        const email=document.getElementById('emai').value;
        const tele=document.getElementById('phone').value;
        const pass=document.getElementById('pass').value;
            const res=await fetch('/login',{
                method:"POST",
                headers:{
                    'Content-Type':'application/json'
                },
                body:JSON.stringify({
                    tele,
                    email,
                    pass
                })
            })

            const resRes=await res.json();
            if(!res.ok){
                return console.error('Error,: ',res.status,res.statusText,res.text);
            }
            if(resRes.errInLogin){
                console.log("User not found...");
                const infor=document.getElementById('infor');
                infor.textContent=resRes.errInLogin;
                return setTimeout(()=>{
                    infor.textContent=' ';
                },10000);
            }

            const infor=document.getElementById('infor');
            infor.textContent=resRes.msg;
            const now = new Date().getTime();
            const expiresAt = now +10* 5 * 1000;
            localStorage.setItem('authToken', resRes.token);
            console.log(email);
            localStorage.setItem('email', email);
            localStorage.setItem('emailExpiry', expiresAt.toString());
            setTimeout(()=>{
                console.log("Redirecting...");
                window.location.href=resRes.red;
            },5000);
            console.log(resRes)
        });

        