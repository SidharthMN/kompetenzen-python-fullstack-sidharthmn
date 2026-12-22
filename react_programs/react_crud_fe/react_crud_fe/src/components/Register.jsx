import React , {useEffect, useState} from 'react'
import { Card , CardHeader , CardBody , Form , CardFooter, Button } from 'react-bootstrap'
import { useLocation, useNavigate } from 'react-router-dom'

const Register = () => {
  const navigate= useNavigate();
  const location = useLocation();
  const [student,setStudent]=useState({})
  const [students,setStudents]=useState(location.state?.responsedata || [])
  

  function handleChange(event){
    setStudent({...student,[event.target.name]:event.target.value})
    // console.log(event.target.name)
    // console.log(event.target.value)
  }

  function handleSubmit(event){
    event.preventDefault();
    setStudents([...students,student])
    setStudent({
      studentName:"",
      studentAge:"",
      studentPlace:""
    })
  }

  useEffect(()=>{
    // console.log(students)

  },[students])

  function handleClick(){
    navigate('/view',{
      state:{
        datastudents:students
      }
    })
  }

  return (
    <div className='w-50 mt-5 offset-3'>
      <Card>
        <CardHeader>
            <h2>Register Here</h2>
        </CardHeader>
        <Form onSubmit={handleSubmit}> 
          <CardBody>
            <Form.Group className="mb-3" >
              <Form.Label style={{color:"black"}}>Name</Form.Label>
              <Form.Control type="text" placeholder="Enter Your Name" name='studentName' value={student.studentName || ""} onChange={handleChange}/>
            </Form.Group>

            <Form.Group className="mb-3" >
                    <Form.Label style={{color:"black"}}>Your Age</Form.Label>
                    <Form.Control type="number" placeholder="Enter Your Age" name='studentAge' value={student.studentAge || ""} onChange={handleChange}/>
            </Form.Group>

            <Form.Group className="mb-3" >
                    <Form.Label style={{color:"black"}}>Your Place</Form.Label>
                    <Form.Control type="text" placeholder="Enter Your Place" name='studentPlace' value={student.studentPlace || ""}  onChange={handleChange}/>
            </Form.Group>
          </CardBody>
          <CardFooter>
              <Button variant='success' type='submit'>Add User</Button>
          </CardFooter>
        </Form>
      </Card>
      <Button variant='info' className='mt-5 col-2' onClick={handleClick}>View All</Button>
    </div>
  )
}

export default Register
