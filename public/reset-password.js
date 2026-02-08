const params = new URLSearchParams(window.location.search);
const token = params.get("token");

document.getElementById("resetForm").addEventListener("submit", async (e)=>{
  e.preventDefault();

  const newPassword = document.getElementById("password").value;
  const repeatPassword = document.getElementById("repeatPassword").value;

  if(newPassword !== repeatPassword){
    alert("Passwords do not match");
    return;
  }

  const res = await fetch(`/users/reset-password?token=${token}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      newPassword,
      repeatPassword
    })
  });

  const data = await res.json();
  console.log(data);
});
