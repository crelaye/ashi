const payBtn=document.getElementById('sub');
const email=document.getElementById("email").value;
const amount=document.getElementById('ted').value;
const form = document.getElementById('form');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const amount = document.getElementById('ted').value.trim();

    if (!email || !amount || isNaN(amount)) {
        alert("Please enter a valid email and amount.");
        return;
    }

    const refer = 'payment_verification_' + Math.random().toString(36).substr(2, 9);

    const response = await fetch('/pay', {
        method: "POST",
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email,
            amount,
            refer
        })
    });
    email.value='';
    amount.value='';
    const result = await response.json();

    if (!response.ok) {
        console.error("Error initiating payment");
        return;
    }

    const amountKobo = parseInt(amount) * 100;
    const handler = PaystackPop.setup({
        key: 'pk_live_00c3bb6d40a8ec4b19d0c289864d76c594618ddb',
        email: email,
        amount: amountKobo,
        currency: 'NGN',
        reference: result.rece,
        callback: function(response) {
            fetch(`/verify-pay?reference=${response.reference}&email=${email}`)
                .then(res => res.json())
                .then(resp => {
                    if (resp.suc) {
                        alert('Payment successful. Thank you!');
                        document.getElementById('roomErr').textContent = 'Payment successful. Thank you!';
                    } else if (resp.payErr) {
                        alert('Payment failed or was not completed.');
                    } else if (resp.Errtr) {
                        alert('Error in processing payment.');
                    } else {
                        alert('Verification failed.');
                    }
                })
                .catch(err => {
                    console.error('Verification error', err);
                });
        },
        onClose: function () {
            console.log('Payment popup closed');
        }
    });

    handler.openIframe();
});