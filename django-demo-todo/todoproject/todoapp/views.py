from django.shortcuts import render , redirect
from django.http import HttpResponse
from .models import TaskModel

# Create your views here.
def listTodo(request):
    todos = TaskModel.objects.all()
    #rows = [f"{t.title} - {t.description} " for t in todos]
    return render(request,'todo/task_list.html',{'tasks' : todos})

def addTodo(request):
  if request.method == 'POST':
        title = request.POST.get("title")
        description=request.POST.get("description")
        todo = TaskModel.objects.create(title=title , description=description)
        return redirect('task_list')
  else:
    return render(request,'todo/add_task.html')
    #todo = TaskModel(title=t , description = d)
    #todo.save()

    #return HttpResponse(f"Create Todo : {todo.title}")

def updateTodo(request,id):
    return HttpResponse("UPDATE TODOS")

def deleteTodo(request,id):
    task = TaskModel.objects
    return HttpResponse("DELETE TODOS")



#http://127.0.0.1:8000/api/add/?title=Task3&description=Description3
