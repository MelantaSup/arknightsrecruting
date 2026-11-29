import {operators} from './operators.js';

const buttonTags = document.querySelectorAll ('.tag-btn');
const selectedCount = document.querySelector ('#selected-count');
const clearBtn = document.querySelector ('#clear-btn');
const resultsContainer = document.querySelector ('#results-container');
const selectedTags = new Set();
const maxTags = 5;

function handleTagsChange() {
    selectedCount.textContent = `(${selectedTags.size}/${maxTags})`;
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
