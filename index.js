import {operators} from './operators.js';

const buttonTags = document.querySelectorAll ('.tag-btn');
const selectedCount = document.querySelector ('#selected-count');
const clearBtn = document.querySelector ('#clear-btn');
const resultsContainer = document.querySelector ('#results-container');
const selectedTags = new Set();
const maxTags = 5;

function handleTagsChange() {
    selectedCount.textContent = `(${selectedTags.size}/${maxTags})`;
    const results = calculateResults(selectedTags);
    renderResults(results); 
};
buttonTags.forEach((button) => {
    button.addEventListener('click', () => {
        const tag = button.dataset.tag;
        if (selectedTags.has(tag)) {
            selectedTags.delete(tag);
            button.classList.remove('active');
        }
        else {
            if (selectedTags.size >= maxTags) {
                return;
            }
            selectedTags.add(tag);
            button.classList.add('active');
        }
        handleTagsChange();
    });
});

clearBtn.addEventListener('click', () => {
    selectedTags.clear();
    buttonTags.forEach((button) => {
        button.classList.remove('active');
    });
    handleTagsChange();
});

function getCombinations(tagsArray) {
    const combinations = [];
    const n = tagsArray.length;
    for (let i=0; i<n; i++) {
        combinations.push([tagsArray[i]]);
    }
    for (let i=0; i<n; i++) {
        for (let j=i+1; j<n; j++) {
            combinations.push([tagsArray[i], tagsArray[j]]);
        }
    }
    for (let i=0; i<n; i++) {
        for (let j=i+1; j<n; j++) {
            for (let k=j+1; k<n; k++) {
                combinations.push([tagsArray[i], tagsArray[j], tagsArray[k]]);
            }
        }
    }
    return combinations;
};

function calculateResults (tagsSet){
    const tagsArray = Array.from(tagsSet);
    const combinations = getCombinations(tagsArray);
    const result = [];
    combinations.forEach((combo) => {
        const topOperator = combo.includes ('Top Operator');
        const matchOperators = operators.filter((op) => {
            if (op.rarity === 6 && !topOperator) {
                return false;
            }
            return combo.every ((tag) => op.tags.includes(tag));
        });
        if (matchOperators.length >0) {
            matchOperators.sort ((a,b) => b.rarity - a.rarity);
            const nonRobot = matchOperators.filter ((op) => op.rarity>1);
            const poolMin = nonRobot.length>0 ? nonRobot : matchOperators;
            const minRarity = Math.min(...poolMin.map ((op) => op.rarity));
            result.push({
                tags: combo,
                operators: matchOperators,
                minRarity: minRarity
            });       
        }
    });
    return result;
};

function renderResults(results) {
    resultsContainer.replaceChildren();
    results.forEach((item) => {
        const line = document.createElement('p');
        const names = item.operators.map((op) => `${op.name} (${op.rarity}*)`).join(', ');
        line.textContent = `[${item.tags.join('+')}]: ${names}`;
        resultsContainer.appendChild(line);
    });
}
