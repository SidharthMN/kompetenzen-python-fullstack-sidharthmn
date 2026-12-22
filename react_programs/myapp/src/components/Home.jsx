// import LogicalAndExample from './LogicalAndExample'; 
// import NullExample from './NullExample';
import SwitchExample from './SwitchExample';

function Home() {
// const isLoggedIn= true;
// const messages = ["Hi", "Welcome", "Suprabhat", "Heyyo", "Tails"] 
// const showwarning = true;
const status="";
return (
<div>
    {/* <IfExample isLogged={isLoggedIn}/>*/}
    {/* <TernaryExample is Logged={isLoggedIn} /> */} 
    {/* <LogicalAndExample data={messages}/> */} 
    {/* <NullExample warning={showWarning}/> */}
    <SwitchExample currentStatus={status}/>
</div>
)
}
export default Home