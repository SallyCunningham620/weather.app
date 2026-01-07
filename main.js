//main.js

const API_KEY = 'GN8QFE6DW87Z9CKVN8AA7FSLG';
const refreshBtn = document.getElementById('refresh-btn');
const form = document.getElementById("search-form");
const searchInput = document.getElementById("search-term");
const searchBtn = document.getElementById('search-btn');
const errorMessage = document.getElementById('error');
const locationDetails = document.getElementById('location-details');
const futureDaysEl = document.getElementById("future-days");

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
/*  const futureDays = [];
  for (let i = 0; i < days.length; i++) {
    const day = {
      date: days[i].datetime,
      tempMax: days[i].tempmax,
      tempMin: days[i].tempmin,
      temp: days[i].temp,
      conditions: days[i].conditions,
      description: days[i].description
    };
    futureDays.push(day);
    }*/

  const weatherData = new Weather(
    location,
    timezone,
    dayOne,
    days
    //futureDays,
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
        console.log(json.location);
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

function displayWeather(data) {
  console.log(data);
  if (!data){
    console.log("An error occurred.");
    return
  }
  console.log(data.conditions);
  console.log(data.conditions.value);
  if (data.conditions) {
    if (value === "Clear")
      console.log("clear");
  }
  function setWeather(id, text){
    const element =document.getElementById(id);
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
    setWeather("current-day", `Today: Temp: ${data.dayOne.temp}°C`);
    setWeather("description", `Description: ${data.dayOne.description}`);
    setWeather("conditions", `Conditions: ${data.dayOne.conditions}`);

    futureDaysEl.innerHTML = '<strong>Next 14 days Forecast:</strong>';
    if (futureDaysEl) {
        futureDaysEl.textContent = 'Forecast:';
        // Add a simple list of future days
        for (let i = 1; i < data.futureDays.length; i++) {
            const day = data.futureDays[i];
            console.log(day);
            const p = document.createElement('p');
            p.classList.add("future-daily");
            p.textContent = `${day.datetime}: Max Temp: ${day.tempmax}°C, Min Temp: ${day.tempmin}°C, Conditions: ${day.conditions}`;
            futureDaysEl.appendChild(p);
        }
    }
}

import cloudy from "./assets/cloudy.svg";
import partlyCloudy from "./assets/partly_cloudy.svg";
import sunnyDay from "./assets/sunny.svg";
