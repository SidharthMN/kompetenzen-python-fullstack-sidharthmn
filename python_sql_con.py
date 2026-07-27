#mysql-connector-python

import mysql.connector

conn = mysql.connector.connect( 
host="localhost", 
user="root", 
password="root", 
database="lumira" 
)

if conn.is_connected():
    print("Connected to mysql")

cursor = conn.cursor()
cursor.execute("show tables")
rows=cursor.fetchall()
for row in rows:
  print(row)

cursor = conn.cursor()
table = input("Enter the table name : ")

cursor.execute(f"select* from {table}")
rows=cursor.fetchall()
for row in rows:
  print(row)