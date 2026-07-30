from django.shortcuts import render
from django.http import HttpResponse
from .models import TaskModel

# Create your views here.
def addTodo(request):
    title = request.GET.get("title")
    description=request.GET.get("description")
    todo = TaskModel.objects.create(title=title , description=description)

    #todo = TaskModel(title=t , description = d)
    #todo.save

    return HttpResponse(f"Create Todo : {todo.title}")
def listTodo(request):
    todos = TaskModel.objects.all()
    rows = [f"{t.title} - {t.description} " for t in todos]
    return HttpResponse("<br>".join(rows))
def deleteTodo(request):
    return HttpResponse("DELETE TODOS")
def updateTodo(request):
    return HttpResponse("UPDATE TODOS")


#http://127.0.0.1:8000/api/add/?title=Task3&description=Description3
