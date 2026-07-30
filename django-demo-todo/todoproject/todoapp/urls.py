from django.urls import path
from .views import *

urlpatterns = [
    path('add/',addTodo),
    path('list/',listTodo),
    path('update/',updateTodo),
    path('delete/',deleteTodo),

]