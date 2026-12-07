import { Link } from "react-router-dom";

function App() {
  return (
    <>
      <h1 className="text-3xl text-red-500 font-bold underline">
      Hello world!
    </h1>
    <Link to={"/Auth/login"} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" >Login</Link>
    <Link to={"/Auth/signup"} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" >Signup</Link>
    </>
  )
}

export default App
