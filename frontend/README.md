# DocuMind frontend

## Windows CMD setup

1. Purana frontend band karein aur uska naam frontend-backup rakh lein. ZIP ka frontend folder backend ke saath extract karein.
2. Node.js 22.12+ aur npm installed hon. Pehle terminal mein Django start karein.

```cmd
cd /d C:\Users\USER\Desktop\DocuMind\backend
venv\Scripts\activate
python manage.py runserver
```

3. Doosre terminal mein frontend run karein.

```cmd
cd /d C:\Users\USER\Desktop\DocuMind\frontend
npm ci
npm run dev
```

4. Vite ka printed URL open karein. Create account par username, email, password aur confirm password dein. Signup ke baad email aur password se login karein. Existing account ho to direct login karein.
5. Username check karein. Selectable text wali PDF upload karein. Question poochein. Refresh se login rahega lekin PDF selection aur chat reset honge. Logout ke baad /home login par redirect karega.

## Configuration

.env included hai. Agar missing ho to copy .env.example .env chalayein.
VITE_API_URL=/api/ browser ka route hai. DJANGO_URL=http://127.0.0.1:8000 Vite proxy ka target hai. Django port change ho to DJANGO_URL update karke Vite restart karein. VITE_ values public hain. Koi password ya secret key yahan na rakhein.

## Code samajhne ke liye

- src/main.jsx mein Redux, React Router aur QueryClient providers hain.
- src/store mein access aur refresh tokens Redux aur sessionStorage mein hain. Logout is tab ka cache aur tokens clear karta hai. Server par JWT expire hone tak valid reh sakta hai.
- src/App.jsx mein profile useQuery se load hoti hai. Profile verify hone ke baad workspace khulta hai.
- src/pages/AuthPage.jsx mein signup aur login ke liye useMutation hai.
- src/pages/Home.jsx mein upload aur ask ke liye alag useMutation hain.
- src/services/api.js mein fetch, Bearer token, errors aur 401 par one-time retry hai.

| Method | Endpoint | Fields |
| --- | --- | --- |
| POST | /api/users/signup/ | username, email, password, confirm_password |
| POST | /api/users/login/ | email, password. Response mein access_token aur refresh_token |
| POST | /api/users/refresh/ | refresh. Response mein access |
| GET | /api/users/profile/ | Response mein username |
| POST | /api/upload/ | multipart file. Response mein document_id, total_pages |
| POST | /api/ask/ | document_id, question. Response mein answer |

## Public deployment se pehle

Django mein upload aur ask dono par IsAuthenticated lagayein. Upload par owner request.user se save karein. Ask par document ID aur owner dono verify karein. Do accounts se test karein ke doosre user ki document ID par 403 ya 404 mile. PDF media public serve na karein. Browser route guard akela documents protect nahi karta.

npm run build se dist banta hai. Nginx mein /api/ Django ko forward karein aur baaki React routes ke liye index.html fallback rakhein. Vite proxy sirf dev aur preview mein chalta hai.
