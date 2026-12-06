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
    result.sort((a, b) => {
        if (b.minRarity !== a.minRarity) {
            return b.minRarity - a.minRarity;
        }
        return b.tags.length - a.tags.length;
    })
    return result;
};

function renderResults(results) {
    resultsContainer.replaceChildren();
    if (selectedTags.size === 0) {
        const placeholder = document.createElement('p');
        placeholder.classList.add('placeholder-text');
        placeholder.textContent = 'Выберите теги выше, чтобы увидеть подходящих оперативников';
        resultsContainer.appendChild(placeholder);
        return;
    }
    if (results.length === 0) {
        const empty = document.createElement('p');
            empty.classList.add('placeholder-text');
            empty.textContent = 'Подходящих комбинаций не найдено';
            resultsContainer.appendChild(empty);
            return;
    }
    results.forEach((item) => {
        const card = document.createElement('div');
        card.classList.add('result-card');

        const tagsHeader = document.createElement('p');
        tagsHeader.classList.add('combo-tags');
        tagsHeader.textContent = `[${item.tags.join('+')}]:`;
        const operatorsList = document.createElement('div');
        operatorsList.classList.add('operators-list');

        item.operators.forEach((op) => {
            const badge = document.createElement('span');
            badge.classList.add('op-badge', `rarity-${op.rarity}`);
            badge.textContent = `${op.name} (${op.rarity}*)`;
            operatorsList.appendChild(badge);
        });
        card.appendChild(tagsHeader);
        card.appendChild(operatorsList);
        resultsContainer.appendChild(card);
    });
}
