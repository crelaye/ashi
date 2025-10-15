const form=document.getElementById('form');

form.addEventListener("submit",async(e)=>{
    e.preventDefault();
    const email=document.getElementById('emai').value;
    const prayReq=document.getElementById('pass').value;
    const quest=document.getElementById('phone').value;
    const fname=document.getElementById('fname').value;
    const res=await fetch('/getIt',{
        method:"POST",
        headers:{
            'Content-Type':'application/json'
        },
        body:JSON.stringify({
            email,
            prayReq,
            quest,
            fname
        })
    })
    let resRes=await res.json();
    if(!res.ok){
        console.error('Data not sent,please try again later.');
        return document.getElementById('infor').textContent='Data not sent,please try again later.';
    }
    console.log(resRes);
    document.getElementById('infor').textContent=`${resRes.msg}`

})

const displayResponses = async () => {
  const res = await fetch('/answered');
  const { data } = await res.json();
  console.log(data);

  const container = document.getElementById("responseContainer");
  container.innerHTML = '';

  data.forEach(item => {
    container.innerHTML += `
      <div id="thu">
        <p>${item.id}.<strong> ${item.fname}: </strong> ${item.quest}</p>
        <p id="ret"><strong>Answer:</strong> ${item.response}</p>
      </div>
    `;
  });
};

displayResponses();
