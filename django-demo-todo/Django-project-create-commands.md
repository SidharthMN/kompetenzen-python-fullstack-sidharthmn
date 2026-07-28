Django Project building steps:
1. Create a folder and open in vs code
2. Create Virtual env
   py -m venv env_name
3. Activate virtual environment
   env_name\Scripts\Activate
4. Install Django -> pip install django
5. Create project -> django-admin startproject proj_name
6. Move to project folder -> cd proj_name
7. Create app - py manage.py startapp app_name
8. Open settings.py in proj_name folder
add 'app_name' to the INSTALLED APPS list in settings.py
9. To run the application - python manage.py runserver
10. 0pen the file models .py in the app folder
11. Inside models.py
    class ModelName(models.model):
       field_name = models.DatatypeField(constraints)
12. To check model is ready -> python manage.py makemigrations
13. To migrate the model to db -> python manage.py migrate
14. Go to views.py
       the request - response logic goes in here (FBV AND CBV)
15. Create templates folder in the app_folder
      create html files and write the code in the html 
16. urls - request-response connection

Model - view - template : mvt architecture

To create a SuperUser(Admin)
1. terminal -> python mannage.py createsuperuser
2. add username , email (if needed ) and password (no change will show ), then password (again)

3. if warning is coming - give 'y' and Enter 
4. then runserver
5. to open the admin panel - 127.0.0.1:8000/admin/
6. give username and password - Login

To register a model in admin
1. open admin.py in the app_name folder
2. from .models import Model_name
3. admin.site.register(Model_name)