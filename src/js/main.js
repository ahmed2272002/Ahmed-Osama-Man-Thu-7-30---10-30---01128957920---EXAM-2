let responseMainAPI;
let responseAreaAPI;
let responseMealsAPI;
let recipesGrid = document.querySelector("#recipes-grid")
let area = document.querySelector("#area");
let activeArea = document.getElementsByClassName("activeArea")
let recipesCount = document.querySelector("#recipes-count");
let searchInput = document.querySelector("#search-input");
let debounceTimer;
let gridViewBtn = document.querySelector("#grid-view-btn");
let listViewBtn = document.querySelector("#list-view-btn");
let currentView = "grid";
let currentRecipes = [];

let headerTitle = document.querySelector("#header-title");
let headerSubtitle = document.querySelector("#header-subtitle");

const SECTION_HEADERS = {
    meals: {
        title: "Meals & Recipes",
        subtitle: "Discover delicious and nutritious recipes tailored for you"
    },
    products: {
        title: "Product Scanner",
        subtitle: "Search packaged foods by name or barcode"
    },
    foodlog: {
        title: "Food Log",
        subtitle: "Track your daily nutrition and food intake"
    }
};

function updateHeader(section) {
    let info = SECTION_HEADERS[section];
    if (info && headerTitle && headerSubtitle) {
        headerTitle.textContent = info.title;
        headerSubtitle.textContent = info.subtitle;
    }
}


function getMainAPI() {
    let request = new XMLHttpRequest();
    request.open("GET", "https://nutriplan-api.vercel.app/api/meals/search?q=chicken&page=1&limit=25")
    request.send();
    request.addEventListener("load", function () {
        responseMainAPI = JSON.parse(request.response).results
        display(responseMainAPI)
        hideLoaderIfReady();
    })
}

getMainAPI()

function display(array) {
    currentRecipes = array;

    let box = "";

    if (currentView === "grid") {
        for (let i = 0; i < array.length; i++) {
            box += `
            <div
                  class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                  data-meal-id="${array[i].id}"
                >
                  <div class="relative h-48 overflow-hidden">
                    <img
                      class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      src="${array[i].thumbnail}"
                      alt="${array[i].name}"
                      loading="lazy"
                    />
                    <div class="absolute bottom-3 left-3 flex gap-2">
                      <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-dark">
                        <i class="fa-solid fa-tag text-emerald-600"></i>
                        ${array[i].category}
                      </span>
                      <span class="px-2 py-1 bg-emerald-50 text-xs font-semibold rounded-full text-dark">
                        <i class="fa-solid fa-globe text-blue-600"></i>
                        ${array[i].area === null ? "International" : array[i].area}
                      </span>
                    </div>
                  </div>
                  <div class="p-4">
                    <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
                      ${array[i].name}
                    </h3>
                    <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                      ${array[i].instructions}
                    </p>
                    <div class="flex items-center justify-between text-xs">
                      <span class="font-semibold text-gray-900">
                        <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                        ${array[i].category}
                      </span>
                      <span class="font-semibold text-gray-500">
                        <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                        ${array[i].area === null ? "International" : array[i].area}
                      </span>
                    </div>
                  </div>
                </div>
            `;
        }
        recipesGrid.className = "grid grid-cols-4 gap-5";
    } else {
        for (let i = 0; i < array.length; i++) {
            box += `
            <div
                  class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group flex"
                  data-meal-id="${array[i].id}"
                >
                  <div class="relative w-48 shrink-0 overflow-hidden">
                    <img
                      class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      src="${array[i].thumbnail}"
                      alt="${array[i].name}"
                      loading="lazy"
                    />
                  </div>
                  <div class="p-4 flex-1">
                    <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
                      ${array[i].name}
                    </h3>
                    <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                      ${array[i].instructions}
                    </p>
                    <div class="flex items-center gap-6 text-xs">
                      <span class="font-semibold text-gray-900">
                        <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                        ${array[i].category}
                      </span>
                      <span class="font-semibold text-gray-500">
                        <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                        ${array[i].area === null ? "International" : array[i].area}
                      </span>
                    </div>
                  </div>
                </div>
            `;
        }
        recipesGrid.className = "grid grid-cols-1 md:grid-cols-2 gap-5";
    }

    recipesGrid.innerHTML = box;
}


function getAreaAPI() {
    let request = new XMLHttpRequest();
    request.open("GET", "https://nutriplan-api.vercel.app/api/meals/areas")
    request.send();
    request.addEventListener("load", function () {
        responseAreaAPI = JSON.parse(request.response).results
        displayAreaBtn(responseAreaAPI)
        hideLoaderIfReady();
    })
}

getAreaAPI()

function displayAreaBtn(array2) {
    let box = ""
    for (let i = 0; i < array2.length; i++) {
        if (i <= 9) {
            box +=
                `
        <button
              class="areaBtn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all"
            >
              ${array2[i].name}
            </button>
        `
        }
        else {
            break
        }

    }

    area.innerHTML = `<button
              class="activeArea areaBtn px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all"
            >
              All Recipes
            </button>` + box
}


area.addEventListener("click", function (e) {
    if (e.target.classList.contains("areaBtn")) {
        for (let i = 0; i < activeArea.length; i++) {
            activeArea[i].classList.remove("activeArea");
        }
        e.target.classList.add("activeArea");

        let selectedArea = e.target.textContent.trim();

        if (selectedArea === "All Recipes") {
            display(responseMainAPI);
            recipesCount.textContent = `Showing ${responseMainAPI.length} recipes`;
            return;
        }

        getMealsByArea(selectedArea);
    }
});


const categories = [
    { name: "Beef", icon: "fa-drumstick-bite", className: "one" },
    { name: "chicken", icon: "fa-drumstick-bite", className: "two" },
    { name: "Dessert", icon: "fa-cake-candles", className: "three" },
    { name: "Lamb", icon: "fa-drumstick-bite", className: "four" },
    { name: "Miscellaneous", icon: "fa-bowl-rice", className: "five" },
    { name: "Pasta", icon: "fa-bowl-food", className: "six" },
    { name: "Pork", icon: "fa-bacon", className: "seven" },
    { name: "Seafood", icon: "fa-fish", className: "eight" },
    { name: "Side", icon: "fa-plate-wheat", className: "nine" },
    { name: "Starter", icon: "fa-utensils", className: "ten" },
    { name: "Vegan", icon: "fa-leaf", className: "eleven" },
    { name: "Vegetarian", icon: "fa-seedling", className: "twelve" },
];

function renderCategories() {
    const grid = document.getElementById("categories-grid");
    if (!grid) return;

    grid.innerHTML = "";

    const html = categories
        .map(
            (cat) => `
    <div
      class="category-card ${cat.className} bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
      data-category="${cat.name}"
    >
      <div class="flex items-center gap-2.5">
        <div
          class="text-white icon w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm"
        >
          <i class="fa-solid ${cat.icon}"></i>
        </div>
        <div>
          <h3 class="text-sm font-bold text-gray-900">${cat.name.charAt(0).toUpperCase() + cat.name.slice(1)
                }</h3>
        </div>
      </div>
    </div>
  `
        )
        .join("");

    grid.insertAdjacentHTML("beforeend", html);


    grid.querySelectorAll(".category-card").forEach(function (card) {
        card.addEventListener("click", function () {
            const category = card.dataset.category;
            getMealsAPI(category)
        });
    });
}

document.addEventListener("DOMContentLoaded", renderCategories);


function getMealsAPI(cate) {
    let request = new XMLHttpRequest();
    request.open("GET", `https://nutriplan-api.vercel.app/api/meals/filter?category=${cate}&page=1&limit=25`)
    request.send()
    request.addEventListener("load", function () {
        responseMealsAPI = JSON.parse(request.response).results
        if (responseMealsAPI.length === 0) {
            recipesCount.textContent = `No ${cate} recipes found`;
            recipesGrid.innerHTML = `
                <div class="col-span-full flex flex-col items-center justify-center py-4 text-center">
                    <i class="fa-solid fa-magnifying-glass text-4xl bg-gray-100 p-5 rounded-full text-gray-400 mb-4"></i>
                    <h3 class="text-2xl text-gray-400 mb-2">
                        No recipes found for ${cate}.
                    </h3>
                </div>
            `;
        } else {
            recipesCount.textContent = `Showing ${responseMealsAPI.length} ${cate} recipes`;
            display(responseMealsAPI);
        }
    })
}



function getMealsByArea(area) {
    let request = new XMLHttpRequest();
    request.open("GET", `https://nutriplan-api.vercel.app/api/meals/filter?area=${area}&page=1&limit=25`);
    request.send();
    request.addEventListener("load", function () {
        let results = JSON.parse(request.response).results;

        if (results.length === 0) {
            recipesCount.textContent = `No ${area} recipes found`;
            recipesGrid.innerHTML = `
                <div class="col-span-full flex flex-col items-center justify-center py-4 text-center">
                    <i class="fa-solid fa-magnifying-glass text-4xl bg-gray-100 p-5 rounded-full text-gray-400 mb-4"></i>
                    <h3 class="text-2xl text-gray-400 mb-2">
                        No recipes found for ${area}.
                    </h3>
                </div>
            `;
        } else {
            recipesCount.textContent = `Showing ${results.length} ${area} recipes`;
            display(results);
        }
    });
}


searchInput.addEventListener("input", function () {
    let query = searchInput.value.trim();

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(function () {
        if (query === "") {
            display(responseMainAPI);
            recipesCount.textContent = `Showing ${responseMainAPI.length} recipes`;
        } else {
            searchMealsAPI(query);
        }
    }, 400);
});

function searchMealsAPI(query) {
    let request = new XMLHttpRequest();
    request.open("GET", `https://nutriplan-api.vercel.app/api/meals/search?q=${query}&page=1&limit=25`);
    request.send();
    request.addEventListener("load", function () {
        let results = JSON.parse(request.response).results;

        if (results.length === 0) {
            recipesCount.textContent = `No recipes found for "${query}"`;
            recipesGrid.innerHTML = `
                <div class="col-span-full flex flex-col items-center justify-center py-4 text-center">
                    <i class="fa-solid fa-magnifying-glass text-4xl bg-gray-100 p-5 rounded-full text-gray-400 mb-4"></i>
                    <h3 class="text-2xl text-gray-400 mb-2">
                        No recipes found. Try a different search term.
                    </h3>
                </div>
            `;
        } else {
            recipesCount.textContent = `Showing ${results.length} results for "${query}"`;
            display(results);
        }
    });
}


gridViewBtn.addEventListener("click", function () {
    currentView = "grid";

    gridViewBtn.classList.add("bg-white", "shadow-sm");
    listViewBtn.classList.remove("bg-white", "shadow-sm");

    display(currentRecipes);
});

listViewBtn.addEventListener("click", function () {
    currentView = "list";

    listViewBtn.classList.add("bg-white", "shadow-sm");
    gridViewBtn.classList.remove("bg-white", "shadow-sm");

    display(currentRecipes);
});






let mealDetailsSection = document.querySelector("#meal-details");
let searchFiltersSection = document.querySelector("#search-filters-section");
let mealCategoriesSection = document.querySelector("#meal-categories-section");
let allRecipesSection = document.querySelector("#all-recipes-section");
let backToMealsBtn = document.querySelector("#back-to-meals-btn");

const USDA_API_KEY = "fKWv12aWv9mzFNpKeAUePv83lea2kmYhF86qfsO7";


recipesGrid.addEventListener("click", function (e) {
    let card = e.target.closest(".recipe-card");
    if (!card) return;

    let mealId = card.dataset.mealId;
    showMealDetails(mealId);
});

function showMealDetails(id) {
    let request = new XMLHttpRequest();
    request.open("GET", `https://nutriplan-api.vercel.app/api/meals/${id}`);
    request.send();
    request.addEventListener("load", function () {
        let response = JSON.parse(request.response);
        let meal = response.result || response;

        renderMealDetails(meal);
        getNutritionAPI(meal);

        searchFiltersSection.classList.add("hidden");
        mealCategoriesSection.classList.add("hidden");
        allRecipesSection.classList.add("hidden");

        mealDetailsSection.classList.remove("hidden");

        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

function renderMealDetails(meal) {
    document.querySelector("#hero-image").src = meal.thumbnail;
    document.querySelector("#hero-image").alt = meal.name;
    document.querySelector("#hero-title").textContent = meal.name;
    document.querySelector("#hero-time").textContent = "30 min";
    document.querySelector("#hero-servings").textContent = "4 services";
    document.querySelector("#hero-calories").textContent = ``;

    let tagsHTML = "";
    if (meal.category) tagsHTML += `<span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${meal.category}</span>`;
    if (meal.area) tagsHTML += `<span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">${meal.area}</span>`;
    if (meal.tags && Array.isArray(meal.tags)) {
        meal.tags.forEach(function (tag) {
            tagsHTML += `<span class="px-3 py-1 bg-purple-500 text-white text-sm font-semibold rounded-full">${tag}</span>`;
        });
    }
    document.querySelector("#hero-tags").innerHTML = tagsHTML;

    document.querySelector("#log-meal-btn").dataset.mealId = meal.id;

    let ingredientsHTML = "";
    if (meal.ingredients && meal.ingredients.length) {
        meal.ingredients.forEach(function (ing) {
            ingredientsHTML += `
                <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
                    <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300" />
                    <span class="text-gray-700">
                        <span class="font-medium text-gray-900">${ing.measure}</span> ${ing.ingredient}
                    </span>
                </div>
            `;
        });
    }
    document.querySelector("#ingredients-list").innerHTML = ingredientsHTML;
    document.querySelector("#ingredients-count").textContent = meal.ingredients ? `${meal.ingredients.length} items` : "";

    let steps = [];
    if (Array.isArray(meal.instructions)) {
        steps = meal.instructions
            .map(function (s) { return s.trim(); })
            .filter(function (s) { return s.length > 0; });
    } else if (typeof meal.instructions === "string") {
        steps = meal.instructions
            .split(/\r\n|\n/)
            .map(function (s) { return s.trim(); })
            .filter(function (s) { return s.length > 0; });
    }

    let instructionsHTML = "";
    steps.forEach(function (step, index) {
        instructionsHTML += `
            <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
                    ${index + 1}
                </div>
                <p class="text-gray-700 leading-relaxed pt-2">${step}</p>
            </div>
        `;
    });
    document.querySelector("#instructions-list").innerHTML = instructionsHTML;

    let videoSection = document.querySelector("#video-section");
    if (meal.youtube) {
        let videoId = meal.youtube.split("v=")[1];
        document.querySelector("#video-iframe").src = `https://www.youtube.com/embed/${videoId}`;
        videoSection.classList.remove("hidden");
    } else {
        videoSection.classList.add("hidden");
    }
}

function getNutritionAPI(meal) {
    let ingredientsList = meal.ingredients.map(function (ing) {
        return `${ing.measure} ${ing.ingredient}`;
    });

    let nutritionContainer = document.querySelector("#nutrition-facts-container");
    nutritionContainer.innerHTML = `
        <div class="text-center py-8 text-gray-400">
            <i class="fa-solid fa-spinner fa-spin text-3xl mb-3"></i>
            <p class="text-sm">Calculating nutrition facts...</p>
        </div>
    `;

    let request = new XMLHttpRequest();
    request.open("POST", "https://nutriplan-api.vercel.app/api/nutrition/analyze");
    request.setRequestHeader("Content-Type", "application/json");
    request.setRequestHeader("x-api-key", USDA_API_KEY);
    request.send(JSON.stringify({
        recipeName: meal.name,
        ingredients: ingredientsList
    }));

    request.addEventListener("load", function () {
        try {
            let response = JSON.parse(request.response);

            if (!response.success) {
                throw new Error("API returned success:false");
            }

            renderNutritionFacts(response.data);
        } catch (err) {
            console.error("Nutrition parse error:", err);
            nutritionContainer.innerHTML = `
                <div class="text-center py-8 text-gray-400">
                    <i class="fa-solid fa-circle-exclamation text-3xl mb-3"></i>
                    <p class="text-sm">Could not load nutrition data.</p>
                </div>
            `;
        }
    });

    request.addEventListener("error", function () {
        nutritionContainer.innerHTML = `
            <div class="text-center py-8 text-gray-400">
                <i class="fa-solid fa-circle-exclamation text-3xl mb-3"></i>
                <p class="text-sm">Failed to fetch nutrition data.</p>
            </div>
        `;
    });
}

function renderNutritionFacts(data) {
    let nutritionContainer = document.querySelector("#nutrition-facts-container");

    let perServing = data.perServing || {};
    let totalCalories = data.totals ? data.totals.calories : perServing.calories;

    let calories = perServing.calories || 0;
    let protein = perServing.protein || 0;
    let carbs = perServing.carbs || 0;
    let fat = perServing.fat || 0;
    let fiber = perServing.fiber || 0;
    let sugar = perServing.sugar || 0;
    let saturatedFat = perServing.saturatedFat || 0;
    let cholesterol = perServing.cholesterol || 0;
    let sodium = perServing.sodium || 0;

    currentMealData = {
        name: data.recipeName,
        thumbnail: document.querySelector("#hero-image").src,
        calories: calories,
        protein: protein,
        carbs: carbs,
        fat: fat
    };
    document.querySelector("#hero-calories").textContent = `${calories} cal/serving`;

    nutritionContainer.innerHTML = `
        <p class="text-sm text-gray-500 mb-4">Per serving</p>

        <div class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl">
            <p class="text-sm text-gray-600">Calories per serving</p>
            <p class="text-4xl font-bold text-emerald-600">${calories}</p>
            <p class="text-xs text-gray-500 mt-1">Total: ${totalCalories} cal</p>
        </div>

        <div class="space-y-4">
            ${nutritionRow("Protein", protein, "emerald")}
            ${nutritionRow("Carbs", carbs, "blue")}
            ${nutritionRow("Fat", fat, "purple")}
            ${nutritionRow("Fiber", fiber, "orange")}
            ${nutritionRow("Sugar", sugar, "pink")}
            ${nutritionRow("Saturated Fat", saturatedFat, "red")}
        </div>

        <div class="mt-6 pt-6 border-t food-items border-gray-100">
            <h3 class="text-sm font-semibold text-gray-900 mb-3">Other</h3>
            <div class="grid grid-cols-2 gap-3 text-sm">
                <div class="flex justify-between">
                    <span class="text-gray-600">Cholesterol</span>
                    <span class="font-medium">${cholesterol}mg</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-600">Sodium</span>
                    <span class="font-medium">${sodium}mg</span>
                </div>
            </div>
        </div>
    `;
}

function nutritionRow(label, value, color) {
    let val = value || 0;
    let barWidth = Math.min(val * 2, 100);

    return `
        <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-${color}-500"></div>
                <span class="text-gray-700">${label}</span>
            </div>
            <span class="font-bold text-gray-900">${val}g</span>
        </div>
        <div class="w-full bg-gray-100 rounded-full h-2">
            <div class="bg-${color}-500 h-2 rounded-full" style="width: ${barWidth}%"></div>
        </div>
    `;
}

backToMealsBtn.addEventListener("click", function () {
    hideAllMainSections();
    searchFiltersSection.classList.remove("hidden");
    mealCategoriesSection.classList.remove("hidden");
    allRecipesSection.classList.remove("hidden");
    setActiveNav(navMeals);
    updateHeader("meals");
    saveActiveSection("meals");
});




let logMealModal = document.querySelector("#log-meal-modal");
let logMealBtn = document.querySelector("#log-meal-btn");
let modalCancelBtn = document.querySelector("#modal-cancel-btn");
let modalConfirmBtn = document.querySelector("#modal-confirm-btn");
let servingsInput = document.querySelector("#servings-input");
let servingsDecrease = document.querySelector("#servings-decrease");
let servingsIncrease = document.querySelector("#servings-increase");

let currentServings = 1;
let currentMealData = null;

const MIN_SERVINGS = 0.5;
const MAX_SERVINGS = 10;
const SERVINGS_STEP = 0.5;


logMealBtn.addEventListener("click", function () {
    if (!currentMealData) return;

    currentServings = 1;
    servingsInput.value = currentServings;

    document.querySelector("#modal-meal-image").src = currentMealData.thumbnail;
    document.querySelector("#modal-meal-name").textContent = currentMealData.name;

    updateModalNutrition();

    logMealModal.classList.remove("hidden");
    logMealModal.classList.add("flex");
});


function closeModal() {
    logMealModal.classList.add("hidden");
    logMealModal.classList.remove("flex");
}

modalCancelBtn.addEventListener("click", closeModal);


logMealModal.addEventListener("click", function (e) {
    if (e.target === logMealModal) closeModal();
});


servingsDecrease.addEventListener("click", function () {
    currentServings = Math.max(MIN_SERVINGS, currentServings - SERVINGS_STEP);
    servingsInput.value = currentServings;

});


servingsIncrease.addEventListener("click", function () {
    currentServings = Math.min(MAX_SERVINGS, currentServings + SERVINGS_STEP);
    servingsInput.value = currentServings;

});


function updateModalNutrition() {
    if (!currentMealData) return;

    document.querySelector("#modal-calories").textContent = Math.round(currentMealData.calories);
    document.querySelector("#modal-protein").textContent = `${Math.round(currentMealData.protein)}g`;
    document.querySelector("#modal-carbs").textContent = `${Math.round(currentMealData.carbs)}g`;
    document.querySelector("#modal-fat").textContent = `${Math.round(currentMealData.fat)}g`;
}


modalConfirmBtn.addEventListener("click", function () {
    let totalCalories = Math.round(currentMealData.calories * currentServings);
    let totalProtein = Math.round(currentMealData.protein * currentServings);
    let totalCarbs = Math.round(currentMealData.carbs * currentServings);
    let totalFat = Math.round(currentMealData.fat * currentServings);

    addLoggedItem({
        name: currentMealData.name,
        type: "recipe",
        image: currentMealData.thumbnail,
        subtitle: `${currentServings} serving${currentServings !== 1 ? "s" : ""} · Recipe`,
        calories: totalCalories,
        protein: totalProtein,
        carbs: totalCarbs,
        fat: totalFat
    });

    closeModal();

    Swal.fire({
        icon: "success",
        html: `
            <div class="flex flex-col items-center w-64 h-64">
                <h2 class="text-2xl font-bold text-gray-900 mb-3">Meal Logged!</h2>
                <p class="text-gray-500 mb-4">
                    ${currentMealData.name} (${currentServings} servings) has been added to your daily log.
                </p>
                <p class="text-emerald-600 font-bold text-lg">+${totalCalories} calories</p>
            </div>
        `,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: false,
        width: 600,
        padding: "2rem",
        customClass: { popup: "rounded-2xl" }
    });
});




let navMeals = document.querySelector("#nav-meals");
let navProducts = document.querySelector("#nav-products");
let navFoodlog = document.querySelector("#nav-foodlog");

let productsSection = document.querySelector("#products-section");
let foodlogSection = document.querySelector("#foodlog-section");

let allNavLinks = [navMeals, navProducts, navFoodlog];

function setActiveNav(activeLink) {
    allNavLinks.forEach(function (link) {
        link.classList.remove("bg-emerald-50", "text-emerald-700");
        link.classList.add("text-gray-600");

        let icon = link.querySelector("i");
        let text = link.querySelector("span");
        icon.classList.remove("w-5");
        icon.classList.add("w-5");
        text.classList.remove("font-semibold");
        text.classList.add("font-medium");
    });

    activeLink.classList.remove("text-gray-600");
    activeLink.classList.add("bg-emerald-50", "text-emerald-700");
    activeLink.querySelector("span").classList.remove("font-medium");
    activeLink.querySelector("span").classList.add("font-semibold");
}

function hideAllMainSections() {
    searchFiltersSection.classList.add("hidden");
    mealCategoriesSection.classList.add("hidden");
    allRecipesSection.classList.add("hidden");
    mealDetailsSection.classList.add("hidden");
    productsSection.classList.add("hidden");
    foodlogSection.classList.add("hidden");
}


navMeals.addEventListener("click", function (e) {
    e.preventDefault();

    hideAllMainSections();

    searchFiltersSection.classList.remove("hidden");
    mealCategoriesSection.classList.remove("hidden");
    allRecipesSection.classList.remove("hidden");

    setActiveNav(navMeals);
    updateHeader("meals"); 
    saveActiveSection("meals");
    window.scrollTo({ top: 0, behavior: "smooth" });
});


navProducts.addEventListener("click", function (e) {
    e.preventDefault();

    hideAllMainSections();

    productsSection.classList.remove("hidden");

    setActiveNav(navProducts);
    updateHeader("products");
    saveActiveSection("products");
    window.scrollTo({ top: 0, behavior: "smooth" });
});


navFoodlog.addEventListener("click", function (e) {
    e.preventDefault();

    hideAllMainSections();

    foodlogSection.classList.remove("hidden");

    setActiveNav(navFoodlog);
    updateHeader("foodlog");
    saveActiveSection("foodlog");
    window.scrollTo({ top: 0, behavior: "smooth" });
});




let productSearchInput = document.querySelector("#product-search-input");
let searchProductBtn = document.querySelector("#search-product-btn");
let productsGrid = document.querySelector("#products-grid");
let productsCount = document.querySelector("#products-count");

function searchProducts(query) {
    if (!query) {
        showProductEmptyState();
        return;
    }

    productsCount.textContent = "Searching...";
    productsGrid.innerHTML = `
        <div class="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <i class="fa-solid fa-spinner fa-spin text-4xl text-emerald-500 mb-4"></i>
            <p class="text-gray-500">Searching products...</p>
        </div>
    `;

    let request = new XMLHttpRequest();
    request.open("GET", `https://nutriplan-api.vercel.app/api/products/search?q=${encodeURIComponent(query)}&page=1&limit=24`);
    request.send();

    request.addEventListener("load", function () {
        try {
            let response = JSON.parse(request.response);
            let results = response.results || [];

            if (results.length === 0) {
                showProductEmptyState();
            } else {
                let total = response.pagination ? response.pagination.total : results.length;
                productsCount.textContent = `Found ${total} products for "${query}"`;
                lastProductResults = results;
                applyGradeFilter();
            }
        } catch (err) {
            console.error("Product search parse error:", err);
            showProductEmptyState();
        }
    });

    request.addEventListener("error", function () {
        showProductEmptyState();
    });
}

function displayProducts(products) {
    let box = "";

    let gradeColors = {
        a: "bg-green-500",
        b: "bg-lime-500",
        c: "bg-yellow-500",
        d: "bg-orange-500",
        e: "bg-red-500"
    };

    products.forEach(function (p) {
        let n = p.nutrients || {};
        let grade = (p.nutritionGrade || "").toLowerCase();
        let showGrade = grade && grade !== "unknown";
        let gradeColor = gradeColors[grade] || "bg-gray-400";
        productsByBarcode[p.barcode] = p;

        let imageHTML = p.image
            ? `<img class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" src="${p.image}" alt="${p.name}" loading="lazy" />`
            : `<i class="fa-solid fa-box text-4xl text-gray-300"></i>`;

        box += `
            <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-barcode="${p.barcode}">
                <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
                    ${imageHTML}
                    ${showGrade ? `<div class="absolute top-2 left-2 ${gradeColor} text-white text-xs font-bold px-2 py-1 rounded uppercase">Nutri-Score ${grade}</div>` : ""}
                    ${p.novaGroup ? `<div class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center" title="NOVA ${p.novaGroup}">${p.novaGroup}</div>` : ""}
                </div>

                <div class="p-4">
                    <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${p.brand || "Unknown Brand"}</p>
                    <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">${p.name}</h3>

                    <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
                        <span><i class="fa-solid fa-fire mr-1"></i>${Math.round(n.calories || 0)} kcal/100g</span>
                    </div>

                    <div class="grid grid-cols-4 gap-1 text-center">
                        <div class="bg-emerald-50 rounded p-1.5">
                            <p class="text-xs font-bold text-emerald-700">${(n.protein || 0).toFixed(1)}g</p>
                            <p class="text-[10px] text-gray-500">Protein</p>
                        </div>
                        <div class="bg-blue-50 rounded p-1.5">
                            <p class="text-xs font-bold text-blue-700">${(n.carbs || 0).toFixed(1)}g</p>
                            <p class="text-[10px] text-gray-500">Carbs</p>
                        </div>
                        <div class="bg-purple-50 rounded p-1.5">
                            <p class="text-xs font-bold text-purple-700">${(n.fat || 0).toFixed(1)}g</p>
                            <p class="text-[10px] text-gray-500">Fat</p>
                        </div>
                        <div class="bg-orange-50 rounded p-1.5">
                            <p class="text-xs font-bold text-orange-700">${(n.sugar || 0).toFixed(1)}g</p>
                            <p class="text-[10px] text-gray-500">Sugar</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    productsGrid.innerHTML = box;
}

searchProductBtn.addEventListener("click", function () {
    let query = productSearchInput.value.trim();
    searchProducts(query);
});

productSearchInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        let query = productSearchInput.value.trim();
        searchProducts(query);
    }
});



let barcodeInput = document.querySelector("#barcode-input");
let lookupBarcodeBtn = document.querySelector("#lookup-barcode-btn");

function lookupBarcode(barcode) {
    if (!barcode) {
        showProductEmptyState();
        return;
    }

    productsCount.textContent = "Looking up product...";
    productsGrid.innerHTML = `
        <div class="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <i class="fa-solid fa-spinner fa-spin text-4xl text-emerald-500 mb-4"></i>
            <p class="text-gray-500">Looking up barcode...</p>
        </div>
    `;

    let request = new XMLHttpRequest();
    request.open("GET", `https://nutriplan-api.vercel.app/api/products/barcode/${barcode}`);
    request.send();

    request.addEventListener("load", function () {
        try {
            let response = JSON.parse(request.response);

            if (!response.result) {
                throw new Error("No product found");
            }

            productsCount.textContent = `Found product: ${response.result.name}`;
            lastProductResults = [response.result];
            applyGradeFilter();
        } catch (err) {
            console.error("Barcode lookup error:", err);
            showProductEmptyState();
        }
    });

    request.addEventListener("error", function () {
        showProductEmptyState();
    });
}

lookupBarcodeBtn.addEventListener("click", function () {
    let barcode = barcodeInput.value.trim();
    lookupBarcode(barcode);
});

barcodeInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        let barcode = barcodeInput.value.trim();
        lookupBarcode(barcode);
    }
});

let lastProductResults = [];
let currentGradeFilter = "";


let nutriScoreFilters = document.querySelectorAll(".nutri-score-filter");

nutriScoreFilters.forEach(function (btn) {
    btn.addEventListener("click", function () {
        nutriScoreFilters.forEach(function (b) {
            b.classList.remove("bg-emerald-600", "text-white");
        });

        currentGradeFilter = btn.dataset.grade;
        btn.classList.add("bg-emerald-600", "text-white");

        applyGradeFilter();
    });
});

let productCategoriesContainer = document.querySelector("#product-categories");


const allowedCategories = [
    { id: "breakfast-cereals", displayName: "Breakfast Cereals", icon: "fa-wheat-awn" },
    { id: "beverages", displayName: "Beverages", icon: "fa-bottle-water" },
    { id: "snacks", displayName: "Snacks", icon: "fa-cookie" },
    { id: "dairies", displayName: "Dairy Products", icon: "fa-bowl-food", },
    { id: "fruits", displayName: "Fruits", icon: "fa-apple-whole" },
    { id: "vegetables", displayName: "Vegetables", icon: "fa-carrot", },
    { id: "breads", displayName: "Breads", icon: "fa-bread-slice", },
    { id: "meats", displayName: "Meats", icon: "fa-drumstick-bite" },
    { id: "sauces", displayName: "Sauces", icon: "fa-bottle-droplet" },
];

function renderProductCategories(categories) {

    let apiCategoryIds = categories.map(function (c) { return c.id; });

    let box = "";

    allowedCategories.forEach(function (cat) {

        if (!apiCategoryIds.includes(cat.id)) return;

        box += `
            <button
                class="product-category-btn flex-shrink-0 flex items-center gap-2 px-5 py-3 bg-gradient-to-r ${cat.gradient} text-white rounded-full text-sm font-bold whitespace-nowrap hover:opacity-90 transition-all shadow-sm"
                data-category-id="${cat.id}"
                data-category-name="${cat.displayName}"
            >
                <i class="fa-solid ${cat.icon}"></i>${cat.displayName}
            </button>
        `;
    });

    productCategoriesContainer.innerHTML = box;

    productCategoriesContainer.querySelectorAll(".product-category-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            let categoryId = btn.dataset.categoryId;
            let categoryName = btn.dataset.categoryName;
            searchProductsByCategory(categoryId, categoryName);
        });
    });
}

function loadProductCategories() {
    let request = new XMLHttpRequest();
    request.open("GET", "https://nutriplan-api.vercel.app/api/products/categories");
    request.send();

    request.addEventListener("load", function () {
        try {
            let response = JSON.parse(request.response);
            let categories = response.results || [];
            renderProductCategories(categories);
        } catch (err) {
            console.error("Failed to load product categories:", err);
        }
    });
}

loadProductCategories();

function searchProductsByCategory(categoryId, categoryName) {
    productSearchInput.value = "";
    barcodeInput.value = "";

    productsCount.textContent = "Loading...";
    productsGrid.innerHTML = `
        <div class="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <i class="fa-solid fa-spinner fa-spin text-4xl text-emerald-500 mb-4"></i>
            <p class="text-gray-500">Loading ${categoryName}...</p>
        </div>
    `;

    let request = new XMLHttpRequest();
    request.open("GET", `https://nutriplan-api.vercel.app/api/products/category/${categoryId}?page=1&limit=24`);
    request.send();

    request.addEventListener("load", function () {
        try {
            let response = JSON.parse(request.response);
            let results = response.results || [];

            if (results.length === 0) {
                showProductEmptyState();
            } else {
                let total = response.pagination ? response.pagination.total : results.length;
                productsCount.textContent = `Found ${total} products in "${categoryName}"`;
                lastProductResults = results;
                applyGradeFilter();
            }
        } catch (err) {
            console.error("Category fetch error:", err);
            showProductEmptyState();
        }
    });

    request.addEventListener("error", function () {
        showProductEmptyState();
    });
}


function applyGradeFilter() {
    let filtered = lastProductResults;

    if (currentGradeFilter) {
        filtered = lastProductResults.filter(function (p) {
            return (p.nutritionGrade || "").toLowerCase() === currentGradeFilter;
        });
    }

    if (filtered.length === 0) {
        showProductEmptyState();
    } else {
        displayProducts(filtered);
    }
}


document.addEventListener('DOMContentLoaded', function () {
    showProductEmptyState();
});

function showProductEmptyState() {
    productsCount.textContent = "";
    productsGrid.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">
                <i class="fa-solid fa-box-open"></i>
            </div>
            <h3>No products to display</h3>
            <p>Search for a product or browse by category</p>
        </div>
    `;
}




function displayTodayDate() {
    let dateElement = document.querySelector("#foodlog-date");
    if (!dateElement) return;

    let today = new Date();
    let options = { weekday: "long", month: "short", day: "numeric" };
    let formattedDate = today.toLocaleDateString("en-US", options);

    dateElement.textContent = formattedDate;
}

displayTodayDate();



const FOODLOG_STORAGE_KEY = "nutriplan-foodlog";
const FOODLOG_COUNTER_KEY = "nutriplan-foodlog-counter";

let loggedItems = loadFoodLogFromStorage();
let itemIdCounter = parseInt(localStorage.getItem(FOODLOG_COUNTER_KEY)) || 1;

function loadFoodLogFromStorage() {
    try {
        let saved = localStorage.getItem(FOODLOG_STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch (err) {
        console.error("Failed to load food log from storage:", err);
        return [];
    }
}

function saveFoodLogToStorage() {
    try {
        localStorage.setItem(FOODLOG_STORAGE_KEY, JSON.stringify(loggedItems));
        localStorage.setItem(FOODLOG_COUNTER_KEY, itemIdCounter.toString());
    } catch (err) {
        console.error("Failed to save food log to storage:", err);
    }
}

const DAILY_GOALS = {
    calories: 2000,
    protein: 50,
    carbs: 250,
    fat: 65
};

let clearFoodlogBtn = document.querySelector("#clear-foodlog");
let loggedItemsList = document.querySelector("#logged-items-list");
let loggedItemsTitle = document.querySelector("#logged-items-title");

function addLoggedItem(item) {

    let now = new Date();
    let timeString = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

    loggedItems.push({
        id: itemIdCounter++,
        name: item.name,
        type: item.type,
        image: item.image,
        subtitle: item.subtitle,
        time: timeString,
        date: now.toISOString().slice(0, 10),
        calories: Math.round(item.calories || 0),
        protein: Math.round(item.protein || 0),
        carbs: Math.round(item.carbs || 0),
        fat: Math.round(item.fat || 0)
    });
    saveFoodLogToStorage();
    renderFoodLog();
}

function removeLoggedItem(id) {
    loggedItems = loggedItems.filter(function (i) { return i.id !== id; });
    saveFoodLogToStorage();
    renderFoodLog();
}

function clearAllLoggedItems() {
    loggedItems = [];
    saveFoodLogToStorage();
    renderFoodLog();
}

function renderFoodLog() {

    if (loggedItems.length === 0) {
        loggedItemsList.innerHTML = `
        <div id="foodlog-empty-state" class="text-center py-8 text-gray-500">
            <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i class="fa-solid fa-utensils text-2xl text-gray-300"></i>
            </div>
            <p class="font-semibold text-gray-600 mb-1">No food logged today</p>
            <p class="text-sm text-gray-400 mb-5">Start tracking your nutrition by logging meals or scanning products</p>
            <div class="flex items-center justify-center gap-3">
                <button id="empty-browse-recipes-btn" class="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-all">
                    <i class="fa-solid fa-plus"></i>
                    Browse Recipes
                </button>
                <button id="empty-scan-product-btn" class="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all">
                    <i class="fa-solid fa-barcode"></i>
                    Scan Product
                </button>
            </div>
        </div>
    `;
        clearFoodlogBtn.style.display = "none";

        document.querySelector("#empty-browse-recipes-btn").addEventListener("click", function () {
            hideAllMainSections();
            searchFiltersSection.classList.remove("hidden");
            mealCategoriesSection.classList.remove("hidden");
            allRecipesSection.classList.remove("hidden");
            setActiveNav(navMeals);
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        document.querySelector("#empty-scan-product-btn").addEventListener("click", function () {
            hideAllMainSections();
            productsSection.classList.remove("hidden");
            setActiveNav(navProducts);
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    } else {
        let box = "";
        loggedItems.forEach(function (item) {
            box += `
                <div class="flex items-center justify-between gap-4 p-3 bg-gray-50 rounded-xl" data-item-id="${item.id}">
                    <div class="flex items-center gap-3 flex-1 min-w-0">
                        <img src="${item.image || ''}" alt="${item.name}" class="w-12 h-12 rounded-lg object-cover bg-gray-200 shrink-0" />
                        <div class="min-w-0">
                            <p class="font-semibold text-gray-900 truncate">${item.name}</p>
                            <p class="text-xs text-gray-500">${item.subtitle} <span class="mx-1">·</span> ${item.time}</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-3 shrink-0">
                        <div class="text-right">
                            <p class="font-bold text-emerald-600">${item.calories}</p>
                            <p class="text-[10px] text-gray-400">kcal</p>
                        </div>
                        <span class="px-2 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded">${item.protein}g P</span>
                        <span class="px-2 py-1 bg-amber-50 text-amber-600 text-xs font-semibold rounded">${item.carbs}g C</span>
                        <span class="px-2 py-1 bg-purple-50 text-purple-600 text-xs font-semibold rounded">${item.fat}g F</span>
                        <button class="delete-log-item-btn text-gray-400 hover:text-red-500 transition-colors" data-item-id="${item.id}">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        loggedItemsList.innerHTML = box;
        clearFoodlogBtn.style.display = "inline-flex";

        loggedItemsList.querySelectorAll(".delete-log-item-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                let id = parseInt(btn.dataset.itemId);
                removeLoggedItem(id);
            });
        });
    }

    loggedItemsTitle.textContent = `Logged Items (${loggedItems.length})`;


    let totals = loggedItems.reduce(function (acc, item) {
        acc.calories += item.calories;
        acc.protein += item.protein;
        acc.carbs += item.carbs;
        acc.fat += item.fat;
        return acc;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

    updateProgressBar("calories", totals.calories, DAILY_GOALS.calories, "kcal");
    updateProgressBar("protein", totals.protein, DAILY_GOALS.protein, "g");
    updateProgressBar("carbs", totals.carbs, DAILY_GOALS.carbs, "g");
    updateProgressBar("fat", totals.fat, DAILY_GOALS.fat, "g");
    renderWeeklyOverview();
}

function updateProgressBar(key, current, goal, unit) {
    let pct = Math.min(Math.round((current / goal) * 100), 100);

    document.querySelector(`#progress-${key}-bar`).style.width = `${pct}%`;
    document.querySelector(`#progress-${key}-pct`).textContent = `${pct}%`;
    document.querySelector(`#progress-${key}-current`).textContent = `${current} ${unit}`;
    document.querySelector(`#progress-${key}-goal`).textContent = `${goal} ${unit}`;
}

clearFoodlogBtn.addEventListener("click", function () {
    Swal.fire({
        title: "Clear Today's Log?",
        text: "This will remove all logged food items for today.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#dc2626",
        cancelButtonColor: "#6b7280",
        confirmButtonText: "Yes, clear all"
    }).then(function (result) {
        if (result.isConfirmed) {
            clearAllLoggedItems();

            Swal.fire({
                icon: "success",
                title: "Cleared!",
                text: "Your food log has been cleared.",
                showConfirmButton: false,
                timer: 2000,
                timerProgressBar: false,
                customClass: { popup: "rounded-2xl" }
            });

            showProductToast("Today's log cleared");
        }
    });
});

renderFoodLog();




let productDetailModal = document.querySelector("#product-detail-modal");
let productModalCloseBtn = document.querySelector("#product-modal-close-btn");
let productModalCloseBtn2 = document.querySelector("#product-modal-close-btn-2");
let productModalLogBtn = document.querySelector("#product-modal-log-btn");
let productsByBarcode = {};
let currentProductData = null;


productsGrid.addEventListener("click", function (e) {
    let card = e.target.closest(".product-card");
    if (!card) return;

    let barcode = card.dataset.barcode;
    if (!barcode) return;


    let cached = productsByBarcode[barcode];
    if (cached) {
        openProductModal(cached);
    } else {

        productDetailModal.classList.remove("hidden");
        productDetailModal.classList.add("flex");
        document.querySelector("#product-modal-brand").textContent = "Loading...";
        document.querySelector("#product-modal-name").textContent = "Fetching details...";
    }


    let req1 = new XMLHttpRequest();
    req1.open("GET", `https://nutriplan-api.vercel.app/api/products/barcode/${barcode}`);
    req1.send();

    req1.addEventListener("load", function () {
        let nutriplanProduct = null;
        try {
            let response = JSON.parse(req1.response);
            if (response.result) {
                nutriplanProduct = response.result;
                productsByBarcode[barcode] = nutriplanProduct;
            }
        } catch (err) { }


        if (nutriplanProduct && (nutriplanProduct.ingredientsText || nutriplanProduct.ingredients)) {
            openProductModal(nutriplanProduct);
            return;
        }


        fetchOpenFoodFacts(barcode, nutriplanProduct);
    });

    req1.addEventListener("error", function () {
        fetchOpenFoodFacts(barcode, cached);
    });
});


function fetchOpenFoodFacts(barcode, existingProduct) {
    let req2 = new XMLHttpRequest();
    req2.open("GET", `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
    req2.send();

    req2.addEventListener("load", function () {
        try {
            let response = JSON.parse(req2.response);
            if (response.status !== 1 || !response.product) {

                if (existingProduct) openProductModal(existingProduct);
                return;
            }

            let off = response.product;
            let merged = existingProduct ? { ...existingProduct } : {};


            merged.name = merged.name || off.product_name || off.product_name_en;
            merged.brand = merged.brand || off.brands;
            merged.image = merged.image || off.image_url || off.image_front_url;
            merged.quantity = merged.quantity || off.quantity;
            merged.weight = merged.weight || off.product_quantity;
            merged.nutritionGrade = merged.nutritionGrade || off.nutrition_grades;
            merged.novaGroup = merged.novaGroup || off.nova_group;


            let ingText = off.ingredients_text_en || off.ingredients_text || "";
            if (!ingText && off.ingredients_text_de) ingText = off.ingredients_text_de;
            if (!ingText && off.ingredients_text_fr) ingText = off.ingredients_text_fr;
            if (!ingText && off.ingredients && off.ingredients.length) {

                ingText = off.ingredients.map(function (i) { return i.text; }).join(", ");
            }
            if (ingText) {
                merged.ingredientsText = ingText;
            }


            let allergens = [];
            if (off.allergens && off.allergens.trim()) {
                allergens.push(off.allergens);
            }
            if (off.allergens_tags && off.allergens_tags.length) {
                off.allergens_tags.forEach(function (tag) {
                    let name = tag.replace("en:", "").replace(/-/g, " ");
                    allergens.push(name.charAt(0).toUpperCase() + name.slice(1));
                });
            }
            if (allergens.length) {
                merged.allergens = [...new Set(allergens)];
            }


            if (off.traces && off.traces.trim()) {
                merged.traces = off.traces;
            }


            if (!merged.nutrients && off.nutriments) {
                let n = off.nutriments;
                merged.nutrients = {
                    calories: n["energy-kcal_100g"] || (n.energy_100g ? n.energy_100g / 4.184 : 0),
                    protein: n.proteins_100g || 0,
                    carbs: n.carbohydrates_100g || 0,
                    fat: n.fat_100g || 0,
                    sugar: n.sugars_100g || 0,
                    fiber: n.fiber_100g || 0,
                    saturatedFat: n["saturated-fat_100g"] || 0,
                    sodium: n.sodium_100g || 0
                };
            }

            productsByBarcode[barcode] = merged;
            openProductModal(merged);

        } catch (err) {
            console.error("OFF fetch error:", err);
            if (existingProduct) openProductModal(existingProduct);
        }
    });

    req2.addEventListener("error", function () {
        if (existingProduct) openProductModal(existingProduct);
    });
}

function openProductModal(product) {
    currentProductData = product;
    let n = product.nutrients || {};

    document.querySelector("#product-modal-image").src = product.image || "";
    document.querySelector("#product-modal-image").alt = product.name || "";
    document.querySelector("#product-modal-brand").textContent = product.brand || "Unknown Brand";
    document.querySelector("#product-modal-name").textContent = product.name || "Unknown Product";
    document.querySelector("#product-modal-weight").textContent = product.quantity || product.weight || "";


    let grade = (product.nutritionGrade || "").toLowerCase();
    let gradeBadge = document.querySelector("#product-modal-grade-badge");
    let gradeStyles = {
        a: { bg: "bg-green-100", text: "text-green-700", label: "Excellent" },
        b: { bg: "bg-lime-100", text: "text-lime-700", label: "Good" },
        c: { bg: "bg-yellow-100", text: "text-yellow-700", label: "Average" },
        d: { bg: "bg-orange-100", text: "text-orange-700", label: "Poor" },
        e: { bg: "bg-red-100", text: "text-red-700", label: "Bad" }
    };
    if (grade && grade !== "unknown" && gradeStyles[grade]) {
        let s = gradeStyles[grade];
        gradeBadge.className = `px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${s.bg} ${s.text}`;
        gradeBadge.innerHTML = `<i class="fa-solid fa-circle"></i> ${grade.toUpperCase()} Nutri-Score · ${s.label}`;
        gradeBadge.classList.remove("hidden");
    } else {
        gradeBadge.className = "px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 bg-gray-100 text-gray-600";
        gradeBadge.innerHTML = `<i class="fa-solid fa-circle text-gray-400"></i> Nutri-Score Unknown`;
        gradeBadge.classList.remove("hidden");
    }


    let novaBadge = document.querySelector("#product-modal-nova-badge");
    if (product.novaGroup) {
        let novaLabels = { 1: "Unprocessed", 2: "Processed culinary", 3: "Processed", 4: "Ultra-processed" };
        novaBadge.className = "px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 bg-rose-100 text-rose-700";
        novaBadge.innerHTML = `<i class="fa-solid fa-industry"></i> NOVA ${product.novaGroup} · ${novaLabels[product.novaGroup] || ""}`;
        novaBadge.classList.remove("hidden");
    } else {
        novaBadge.classList.add("hidden");
    }


    document.querySelector("#product-modal-calories").textContent = Math.round(n.calories || 0);
    document.querySelector("#product-modal-protein").textContent = `${(n.protein || 0).toFixed(1)}g`;
    document.querySelector("#product-modal-carbs").textContent = `${(n.carbs || 0).toFixed(1)}g`;
    document.querySelector("#product-modal-fat").textContent = `${(n.fat || 0).toFixed(1)}g`;
    document.querySelector("#product-modal-sugar").textContent = `${(n.sugar || 0).toFixed(1)}g`;
    document.querySelector("#product-modal-saturated-fat").textContent = `${(n.saturatedFat || 0).toFixed(1)}g`;
    document.querySelector("#product-modal-fiber").textContent = `${(n.fiber || 0).toFixed(1)}g`;

    let saltValue = n.sodium ? (n.sodium * 2.5) : 0;
    document.querySelector("#product-modal-salt").textContent = `${saltValue.toFixed(2)}g`;


    let ingredientsSection = document.querySelector("#product-modal-ingredients-section");
    let ingredientsText = product.ingredientsText || product.ingredients || "";
    if (ingredientsText && ingredientsText.trim().length > 0 && ingredientsText.trim() !== "unknown") {
        document.querySelector("#product-modal-ingredients").textContent = ingredientsText;
        ingredientsSection.classList.remove("hidden");
    } else {
        document.querySelector("#product-modal-ingredients").textContent = "No ingredients information available for this product.";
        ingredientsSection.classList.remove("hidden");
    }


    let allergensSection = document.querySelector("#product-modal-allergens-section");
    let allergensText = "";
    if (product.allergens && product.allergens.length) {
        allergensText = Array.isArray(product.allergens) ? product.allergens.join(", ") : product.allergens;
    }
    if (allergensText && allergensText.trim().length > 0) {
        document.querySelector("#product-modal-allergens").textContent = allergensText;
        allergensSection.classList.remove("hidden");
    } else {
        allergensSection.classList.add("hidden");
    }

    productDetailModal.classList.remove("hidden");
    productDetailModal.classList.add("flex");
}

function closeProductModal() {
    productDetailModal.classList.add("hidden");
    productDetailModal.classList.remove("flex");
}

productModalCloseBtn.addEventListener("click", closeProductModal);
productModalCloseBtn2.addEventListener("click", closeProductModal);

productDetailModal.addEventListener("click", function (e) {
    if (e.target === productDetailModal) closeProductModal();
});


productModalLogBtn.addEventListener("click", function () {
    if (!currentProductData) return;

    let n = currentProductData.nutrients || {};
    let quantity = currentProductData.quantity || currentProductData.weight || "";

    addLoggedItem({
        name: currentProductData.name,
        type: "product",
        image: currentProductData.image,
        subtitle: `${currentProductData.brand || "Product"} · 100g`,
        calories: n.calories || 0,
        protein: n.protein || 0,
        carbs: n.carbs || 0,
        fat: n.fat || 0
    });

    closeProductModal();

    let toastMessage = quantity
        ? `${currentProductData.name} - ${quantity} logged to your daily intake!`
        : `${currentProductData.name} logged to your daily intake!`;

    showProductToast(toastMessage);
});

let productToast = document.querySelector("#product-toast");
let productToastMessage = document.querySelector("#product-toast-message");
let toastTimer;

function showProductToast(message) {
    productToastMessage.textContent = message;
    productToast.classList.remove("hidden");
    productToast.querySelector("div").classList.add("toast-notification");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        productToast.classList.add("hidden");
        productToast.querySelector("div").classList.remove("toast-notification");
    }, 3000);
}



const ACTIVE_SECTION_KEY = "nutriplan-active-section";

function saveActiveSection(sectionName) {
    localStorage.setItem(ACTIVE_SECTION_KEY, sectionName);
}

function restoreActiveSection() {
    let saved = localStorage.getItem(ACTIVE_SECTION_KEY);

    if (saved === "products") {
        hideAllMainSections();
        productsSection.classList.remove("hidden");
        setActiveNav(navProducts);
        updateHeader("products");
    } else if (saved === "foodlog") {
        hideAllMainSections();
        foodlogSection.classList.remove("hidden");
        setActiveNav(navFoodlog);
        updateHeader("foodlog");
    } else {
        hideAllMainSections();
        searchFiltersSection.classList.remove("hidden");
        mealCategoriesSection.classList.remove("hidden");
        allRecipesSection.classList.remove("hidden");
        setActiveNav(navMeals);
        updateHeader("meals");
    }
}

restoreActiveSection();


function renderWeeklyOverview() {
    let weeklyChart = document.querySelector("#weekly-chart");
    if (!weeklyChart) return;


    let days = [];
    for (let i = 6; i >= 0; i--) {
        let d = new Date();
        d.setDate(d.getDate() - i);
        days.push(d);
    }

    let weeklyTotalCalories = 0;
    let weeklyTotalItems = 0;
    let daysOnGoal = 0;

    let box = `<div class="grid grid-cols-7 gap-2">`;

    days.forEach(function (d) {
        let dateKey = d.toISOString().slice(0, 10);
        let isToday = dateKey === new Date().toISOString().slice(0, 10);

        let dayItems = loggedItems.filter(function (item) {
            return item.date === dateKey;
        });

        let dayCalories = dayItems.reduce(function (sum, item) {
            return sum + item.calories;
        }, 0);

        weeklyTotalCalories += dayCalories;
        weeklyTotalItems += dayItems.length;

        let pctOfGoal = dayCalories / DAILY_GOALS.calories;
        if (pctOfGoal >= 0.8 && pctOfGoal <= 1.2) {
            daysOnGoal++;
        }

        let weekdayLabel = d.toLocaleDateString("en-US", { weekday: "short" });
        let dayNumber = d.getDate();

        let bgClass = isToday ? "bg-indigo-100" : "";
        let calText = dayCalories > 0
            ? `<p class="text-lg font-bold text-emerald-600">${dayCalories}</p>`
            : `<p class="text-lg font-bold text-gray-300">0</p>`;
        let itemsText = dayItems.length > 0
            ? `<p class="text-xs text-gray-500 mt-1">${dayItems.length} item${dayItems.length !== 1 ? "s" : ""}</p>`
            : "";

        box += `
            <div class="flex flex-col items-center text-center py-3 rounded-xl ${bgClass}">
                <p class="text-xs text-gray-500">${weekdayLabel}</p>
                <p class="text-sm font-semibold text-gray-900 mb-2">${dayNumber}</p>
                ${calText}
                <p class="text-[10px] text-gray-400">kcal</p>
                ${itemsText}
            </div>
        `;
    });

    box += `</div>`;
    weeklyChart.innerHTML = box;


    let avgCalories = Math.round(weeklyTotalCalories / 7);
    document.querySelector("#weekly-avg").textContent = `${avgCalories} kcal`;
    document.querySelector("#weekly-total-items").textContent = `${weeklyTotalItems} item${weeklyTotalItems !== 1 ? "s" : ""}`;
    document.querySelector("#weekly-days-on-goal").textContent = `${daysOnGoal} / 7`;
}




let sidebar = document.querySelector("#sidebar");
let sidebarOverlay = document.querySelector("#sidebar-overlay");
let headerMenuBtn = document.querySelector("#header-menu-btn");
let sidebarCloseBtn = document.querySelector("#sidebar-close-btn");

function openSidebar() {
    sidebar.classList.add("open");
    sidebarOverlay.classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeSidebar() {
    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("active");
    document.body.style.overflow = "";
}


headerMenuBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    openSidebar();
});


sidebarCloseBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    closeSidebar();
});


sidebarOverlay.addEventListener("click", function () {
    closeSidebar();
});


document.querySelectorAll("#sidebar .nav-link").forEach(function (link) {
    link.addEventListener("click", function () {
        if (window.innerWidth <= 1024) {
            closeSidebar();
        }
    });
});


document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && sidebar.classList.contains("open")) {
        closeSidebar();
    }
});





const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
        e.preventDefault();

        let section = "";

        if (link.id === "nav-meals") {
            section = "/home";
        } 
        else if (link.id === "nav-products") {
            section = "/products";
        } 
        else if (link.id === "nav-foodlog") {
            section = "/foodlog";
        }

        history.pushState({}, "", section);
    });
});









window.addEventListener("load", function () {
    let loader = document.querySelector("#app-loading-overlay");
    if (!loader) return;

    loader.classList.add("opacity-0");

    setTimeout(function () {
        loader.classList.add("hidden");
        loader.classList.remove("loading");
    }, 500);
});

function hideLoaderIfReady() {

    if (responseMainAPI && responseAreaAPI) {
        let loader = document.querySelector("#app-loading-overlay");
        if (loader) {
            loader.classList.add("opacity-0");
            setTimeout(function () {
                loader.classList.add("hidden");
                loader.classList.remove("loading");
            }, 500);
        }
    }
}