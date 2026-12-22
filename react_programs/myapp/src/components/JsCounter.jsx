import React from "react";
function JsCounter() {
  let count = 0;

  const incrementCount = () => {
    count = count + 1;
    console.log('Count:', count);
  };

  return (
    <div>
      <h2>Counter using js: {count}</h2>
      <button onClick={incrementCount}>Increment</button>
    </div>
  );
}

export default JsCounter;