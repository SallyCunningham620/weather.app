console.log("Hello");
import "./style.css";
import clear from "./assets/sunny.svg";
import partiallyCloudy from "./assets/partly_cloudy.svg";
import rain from "./assets/rainy.svg";
import snow from "./assets/snowing.svg";
import cloudy from "./assets/cloudy.svg";
import thunderstorm from "./assets/thunderstorm.svg";
import sleet from "./assets/sleet.svg";

//main.js

const API_KEY = 'GN8QFE6DW87Z9CKVN8AA7FSLG';
const refreshBtn = document.getElementById('refresh-btn');
const form = document.getElementById("search-form");
const searchInput = document.getElementById("search-term");
const searchBtn = document.getElementById('search-btn');
const errorMessage = document.getElementById('error');
const locationDetails = document.getElementById('location-details');
const conditionsIcon = document.getElementById('conditions');
const futureDaysEl = document.getElementById("individual-future-days");

class Weather {
    constructor(location, timezone, dayOne, futureDays) {
        this.location = location;
        this.timezone = timezone;
        this.dayOne = dayOne;
        this.futureDays = futureDays;
    }
}
// Initial fetch when page loads
document.addEventListener('DOMContentLoaded', () => {
  // Check localStorage for a persistent search query
  const persistedQuery = localStorage.getItem('lastLocationSearch') || 'London';
  localStorage.setItem('lastLocationSearch', persistedQuery);
  fetchData(persistedQuery); // Fetch using the persisted query
  console.log(persistedQuery);
});

refreshBtn.addEventListener("click", () => {
  const currentValue = localStorage.getItem('lastLocationSearch');
  localStorage.setItem('lastLocationSearch', currentValue);
  fetchData(currentValue);
  console.log(currentValue);
});

form.addEventListener('submit', function(event) {
  event.preventDefault(); // Prevent the default form submission behavior
  const location = searchInput.value.trim();
  if (location) {
    console.log(location);
    localStorage.setItem('lastLocationSearch', location);
    fetchData(location);
    searchInput.value = '';
    errorMessage.textContent = '';
  } else {
      errorMessage.textContent = "Please enter a location.";
    }
  });

function processWeatherData(json) {
  const location = json.resolvedAddress;
  console.log(location);
  const timezone = json.timezone;
  const days = json.days;

  console.log(days);
  const dayOne = {
        date: days[0].datetime,
        tempMax: days[0].tempmax,
        tempMin: days[0].tempmin,
        temp: days[0].temp,
        conditions: days[0].conditions,
        description: days[0].description
  };

console.log(dayOne);

  const weatherData = new Weather(
    location,
    timezone,
    dayOne,
    days
  );

  console.log(weatherData);
  return weatherData;
}


async function fetchData(location){
    errorMessage.textContent = '';
    locationDetails.textContent = 'Fetching Data ...';
    const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}/today?unitGroup=metric&iconSet=icons2&include=days&key=${API_KEY}&contentType=json`
    console.log(url);
    const url2 = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}/last30days?key=${API_KEY}&include=current`
    const url3 = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}?include=days&key=${API_KEY}&contentType=json`
    try {
        const response = await fetch(url3, { mode: 'cors' });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const json = await response.json();
        console.log(json);
        console.log(json.resolvedAddress);
        console.log(json.days[0].conditions);
        console.log(json.days[0].description);
        // Process the JSON data
        const processedWeatherData = processWeatherData(json);
        console.log(processedWeatherData);
        displayWeather(processedWeatherData);
    } catch(error) {
        errorMessage.textContent = "Invalid location or API error. Please try again.";
        locationDetails.textContent = 'Location: ';
        console.log(error);
    };
}

const weatherIcons = {
    'Clear': clear,
    'Partially cloudy': partiallyCloudy,
    'Rain, Partially cloudy': rain,
    'Overcast': cloudy,
    'Rain, Overcast': rain,
    'Snow, Rain, Partially cloudy': sleet,
    'Snow, Rain, Overcast': snow,
    'Rain': thunderstorm,
    'Snow': snow,
    'Snow, Overcast': snow,
};

function displayWeather(data) {
  console.log(data);
  if (!data){
    console.log("An error occurred.");
    return
  }

  function setWeather(id, text){
    const element =document.getElementById(id);
    futureDaysEl.textContent = '';
    if (element) {
      element.textContent = text;
    } else {
      console.log(`Element with ID "${id}" not found in HTML.`);
    }
  } 

  //weather details
    setWeather("location-details", `Location: ${data.location}`);
    setWeather("timezone", `Timezone: ${data.timezone}`);
    
  //current weather details
    setWeather("current-day", `Temp ${data.dayOne.temp}°C`);
    
    console.log(data.dayOne.conditions);
    const currentIconPath = weatherIcons[data.dayOne.conditions];
    console.log(currentIconPath);

    // Check if a valid icon was found for the given condition
    if (currentIconPath) {
      console.log(currentIconPath);
      conditionsIcon.src = currentIconPath;
      conditionsIcon.alt = `Icon for ${data.dayOne.conditions}`;
    }

    setWeather("description", `Description: ${data.dayOne.description}`);

    if (futureDaysEl) {
        // Add a simple list of future days
        for (let i = 1; i < data.futureDays.length; i++) {
            const day = data.futureDays[i];
            console.log(day);
            const divFutureDays = document.createElement('div');
            divFutureDays.classList.add('divFutureDays');
            futureDaysEl.appendChild(divFutureDays);

            const futureDate = document.createElement('h3');
            futureDate.classList.add("future-date");
            futureDate.textContent = `${day.datetime}: `;
            divFutureDays.appendChild(futureDate);

            const minNmaxTemp = document.createElement('p');
            minNmaxTemp.classList.add('minNmaxTemp');
            minNmaxTemp.innerHTML = `Max Temp: ${day.tempmax}°C<br>Min Temp: ${day.tempmin}°C`;
            divFutureDays.appendChild(minNmaxTemp);

            const futureConditions = document.createElement('img');
            futureConditions.classList.add('future-conditions');
            
            console.log(day.conditions);

            const futureIconPath = weatherIcons[day.conditions];
            console.log(futureIconPath);
            divFutureDays.appendChild(futureConditions);

            const futureConditionsText = document.createElement('p');
            futureConditionsText.classList.add('futureConditionsText');
            futureConditionsText.textContent = `${day.conditions}`;
            divFutureDays.appendChild(futureConditionsText);

    // Check if a valid icon was found for the given condition
    if (futureIconPath) {
      console.log(futureIconPath);
      futureConditions.src = futureIconPath;
      futureConditions.alt = `Icon for ${day.conditions}`;
    }
        }

    }
}