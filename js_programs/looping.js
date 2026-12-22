let total=0;
        let prices = [300,643,234,978,456];
        for(let i=0;i<prices.length;i++){
            total+=prices[i];
        }
        console.log("Total : ",total)

        let products=["Soap","Laptop","Brush","ToothBrush","Napkins","Towels"];
        let searchProduct="Laptop";
        for (let i = 0; i < products.length;i++){
            console.log("Checking : ",products[i])
            if(products[i] === searchProduct){
                console.log("Product found : ",products[i]);
                break;
            }

        }

        //continue

        let orders=["confirmed","cancelled","confirmed","cancelled"];
        for(let i=0;i<orders.length;i++){
            if(orders[i]==="cancelled"){
                continue
            }
            console.log("Processing Order : ",i+1);
        }

        //for in

        let employee={
            name:"Sidharth",
            department:"Developer",
            salary:70000000,
            experience:10
        }

        for(let key in employee){
            console.log(key + ":" + employee[key])
        }

        //for of
        for(let product of products){
            console.log(product)
        }

        let balance = 30000;
        let withdrawal= 5000;
        let count=0;

        while(balance>withdrawal){
            balance-=withdrawal;
            count++;
            console.log("Withdrawal : ",+count);
            console.log("Remaining Balance : ",+balance);
            
        }
        console.log("Insufficient balance for final withdrawal")

         let correctPin="****";
        let enteredPin;
        let attempts=0;
        do{
            enteredPin=prompt("Enter 4 digit atm pin : ");
            attempts++
            if(enteredPin===correctPin){
                console.log("PIN Accepted , Welcome!");
            }
            else{
                console.log("Incorrect PIN , Try Again");
            }
        }
        while(enteredPin!==correctPin && attempts<3);

        if(enteredPin!==correctPin){
            console.log("Maximum Attempts reached. Account Blocked")
        }