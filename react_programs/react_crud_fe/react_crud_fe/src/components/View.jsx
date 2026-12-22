import React, { useEffect, useState } from 'react'
import { Button, Table } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';

const View = () => {
  const location = useLocation();
  const navigate=useNavigate();

  const [students,setStudents]=useState(location.state.datastudents)
  useEffect(()=>{
    // console.log(location)
  },[location])

  function handleBack(){
    navigate("/",{
      state:{
        responsedata:students
      }
    })
  }

  function handleSelect(index){
    console.log(index)
  }
  return (
    <div>
      <h1 onClick={handleBack}><i className="bi bi-arrow-left-circle-fill btn btn-warning" style={{borderColor:"black" , borderRadius:"40%" , borderWidth:"2px"}}></i>View Students</h1>
        <Table striped bordered hover className='text-center'>
            <thead>
              <tr>
                <th className='col-1'>ID</th>
                <th className='col-3'>Name</th>
                <th className='col-2'>Age</th>
                <th className='col-3'>Place</th>
                <th className='col-3' colSpan={2}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student,index)=>{
                return(
                  <tr key={index}>
                    <td>{index+1}</td>
                    <td>{student.studentName}</td>
                    <td>{student.studentAge}</td>
                    <td>{student.studentPlace}</td>
                    <td>
                      <Button onClick={()=>{handleSelect(index)}}>
                        Update
                      </Button>
                    </td>
                    <td>
                      <Button variant='danger'>
                        Delete
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
        </Table>
    </div>
  )
}

export default View
