/*let compte;

compte = document.getElementById("compte");
let fidel = document.createElement("fiedlset");
let leg = document.createElement("legend");
let a = document.createTextNode("Ici vous pourrez creer un compte");

leg.appendChild(a);
fidel.appendChild(leg);
compte.appendChild(fidel);*/

const button = document.getElementById("boutton");
button.addEventListener("click", function () {
    const username = document.getElementById("id").value;
    const email = document.getElementById("mail").value;
    const password = document.getElementById("mdp").value;

    let reg = {
        "username": username,
        "email": email,
        "password": password
    };
    fetch("./script.php", {
        "method": "POST",
        "header": {
            "Content-Type": "application/json; charset=utf-8"
        },
        "body": JSON.stringify(reg)
    }).then(function (response) {
        return response.text();
    }).then(function (data) {
        console.log(data);
    })
});