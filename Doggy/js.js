
  "use strict";
	window.onload = init;
	
	function init(){
		getBreedList();
        console.log(localStorage.getItem('lastSearch'))
        document.querySelector("#lastSearch").innerHTML = "Last Breed Searched: "+ localStorage.getItem('lastSearch');
		document.querySelector("#search").onclick = getData;
		document.querySelector("#byBreed").onclick = getBreedSpecificData;
        
	}

	//gets random dog data
	function getData(){
		// 1 - main entry point to web service
		const SERVICE_URL = "https://dog.ceo/api/breeds/image/random/"+ document.querySelector("#howMany").value;
		
		// No API Key required!
		
		// 2 - build up our URL string
		// not necessary for this service endpoint
		let url = SERVICE_URL;
		
		// 3 - parse the user entered term we wish to search
		// not necessary for this service endpoint
		
		// 4 - update the UI
		document.querySelector("#debug").innerHTML = `<b>Querying web service with:</b> <a href="${url}" target="_blank">${url}</a>`;
		
		// 5 - create a new XHR object
		let xhr = new XMLHttpRequest();

		// 6 - set the onload handler
		xhr.onload = dataLoaded;
	
		// 7 - set the onerror handler
		xhr.onerror = dataError;

		// 8 - open connection and send the request
		xhr.open("GET",url);
		xhr.send();
	}
	
    //gets breed specific data
	function getBreedSpecificData(){
        //sets up storage
		let breedname = document.getElementById("breeds").value;
        localStorage.setItem('lastSearch',breedname);
        document.querySelector("#lastSearch").innerHTML = "Last Breed Searched: "+ localStorage.getItem('lastSearch');

		// 1 - main entry point to web service
		const SERVICE_URL = "https://dog.ceo/api/breed/" + breedname + "/images/random/" + document.querySelector("#howMany").value;
		
		// No API Key required!
		
		// 2 - build up our URL string
		// not necessary for this service endpoint
		let url = SERVICE_URL;
		
		// 3 - parse the user entered term we wish to search
		// not necessary for this service endpoint
		
		// 4 - update the UI
		document.querySelector("#debug").innerHTML = `<b>Querying web service with:</b> <a href="${url}" target="_blank">${url}</a>`;
		
		// 5 - create a new XHR object
		let xhr = new XMLHttpRequest();

		// 6 - set the onload handler
		xhr.onload = dataLoaded;
	
		// 7 - set the onerror handler
		xhr.onerror = dataError;

		// 8 - open connection and send the request
		xhr.open("GET",url);
		xhr.send();
	}
	
	function dataError(e){
		console.log("An error occurred");
	}
	
	function dataLoaded(e){
		// 1 - e.target is the xhr object
		let xhr = e.target;
	
		// 2 - xhr.responseText is the JSON file we just downloaded
		console.log(xhr.responseText);
	
		// 3 - turn the text into a parsable JavaScript object
		let obj = JSON.parse(xhr.responseText);
		
		// 4 - if there are no results, print a message and return
		// Here, we don't get an array back, but instead a single object literal with 2 properties
		if(obj.status != "success"){
			document.querySelector("#content").innerHTML = "<p><i>There was a problem!</i></p>";
			return; // Bail out
		}
		
		// 5 - if there is an array of results, loop through them
		let bigString = "<p><i>Here is the result!</i></p>";
		let src = obj.message;
		
		//goes throuhg all the doggies
		src.forEach(element => {
			bigString += `<img onmouseover="highlight(this)" onmouseleave = "unhighlight(this)" src="${element}" alt="random dog" />`
		});
		
        console.log(bigString);
		// 6 - display final results to user
		document.querySelector("#content").innerHTML = bigString;
	}

    //calls all breeds to create dropdown menu
    function getBreedList(){
		// 5 - create a new XHR object
		let xhr = new XMLHttpRequest();

		// 6 - set the onload handler
		xhr.onload = breedListLoaded;
	
		// 7 - set the onerror handler
		xhr.onerror = dataError;

		// 8 - open connection and send the request
		xhr.open("GET","https://dog.ceo/api/breeds/list/all");
		xhr.send();
	}

    //loads breed list
	function breedListLoaded(e){
		// 1 - e.target is the xhr object
		let xhr = e.target;

	
		// 3 - turn the text into a parsable JavaScript object
		let obj = JSON.parse(xhr.responseText);
		
		// 4 - if there are no results, print a message and return
		// Here, we don't get an array back, but instead a single object literal with 2 properties
		if(obj.status != "success"){
			document.querySelector("#content").innerHTML = "<p><i>There was a problem!</i></p>";
			return; // Bail out
		}
		
		// 5 - if there is an array of results, loop through them
		let results = obj.message;

		for (let index = 0; index < Object.keys(results).length; index++) {
			const element = Object.keys(results)[index];
			createMenuBreed(element);
		}
	}

    //puts breed menu items into the menu itself
	function createMenuBreed(name) {
  		var opt = document.createElement('option');
    	opt.value = name;
    	opt.innerHTML = name;
    	document.getElementById("breeds").appendChild(opt);
	}

    function highlight(image){
        console.log("highlight called");
        image.style.borderColor ='rgb(152, 190, 190)';
    }

    function unhighlight(image){
        console.log("unhighlight called");
        image.style.borderColor ='rgb(159, 238, 238)';
    }