import React from 'react'

function StudentList() {
    const students = [
        {id : 1,name :"Aakash",place:"Manacaud"},
        {id : 2,name :"Bryan",place:"Peyad"},
        {id : 3,name :"Cyan",place:"Pattom"},
        {id : 4,name :"Diya",place:"Bakery"},
        {id : 5,name :"Arya",place:"Peta"},
        {id : 6,name :"Navan",place:"Vellad"},
        {id : 7,name :"Ryan",place:"Vellanad"},
        {id : 8,name :"Ashfak",place:"Malayam"},
        {id : 9,name :"Fakhir",place:"Attingal"},
        {id : 10,name :"Laudeyar",place:"Vilayil"},
    ]
  return (
    <div>
        <ul>
            {
                students.map((student)=>(
                <ul>
                    <li key = {student.id}> 
                        {student.name} - {student.place}
                    </li>
                </ul>
                ))
            }
        </ul>
    </div>
  )
}

export default StudentList
