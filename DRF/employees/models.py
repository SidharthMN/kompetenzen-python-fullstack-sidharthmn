from django.db import models

# Create your models here.
class Employee(models.Model):

    ROLE_CHOICES = [
        ('ADMIN','Admin'),
        ('HR','HR'),
        ('EMPLOYEE','Employee')
    ] 
    name = models.CharField(max_length=30)
    email=models.EmailField(unique=True)
    department=models.CharField(max_length=40)
    designation=models.CharField(max_length=20)
    salary=models.DecimalField(max_digits=10,decimal_places=2)
    joining_date=models.DateField()
    role=models.CharField(max_length=20,choices=ROLE_CHOICES,default='EMPLOYEE')

    def __str__(self):
        return self.name



