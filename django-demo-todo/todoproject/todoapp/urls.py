from django.urls import path
from .views import *

urlpatterns = [
    path('add/',addTodo , name= 'add_task'),
    path('list/',listTodo , name = 'task_list'),
    path('update/<int:id>',updateTodo , name='update_task'),
    path('delete/<int:id>',deleteTodo , name='delete_task'),

]