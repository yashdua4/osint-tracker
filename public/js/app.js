document.getElementById('search-btn').addEventListener('click', function() {
    const query = document.getElementById('query').value;
    const resultsDiv = document.getElementById('results');
    const loadingDiv = document.getElementById('loading');

    resultsDiv.innerHTML = '';
    loadingDiv.classList.remove('hidden');

    setTimeout(() => {
        fetch(`/search?query=${encodeURIComponent(query)}`)
            .then(async response => {
                const data = await response.json();
                if (!data.success) {
                    throw new Error(data.error || 'There was an error processing your request.');
                }
                return data.data;
            })
            .then(data => {
                loadingDiv.classList.add('hidden');
                if (data.length > 0) {
                    resultsDiv.innerHTML = '';
                    data.forEach((result, index) => {
                        const resultItem = document.createElement('div');
                        resultItem.classList.add('result-item');
                        resultItem.innerHTML = `
                            <p class="result-title">${index + 1}. <a href="${result.link}" target="_blank">${result.title}</a></p>
                            <p class="result-snippet">${result.snippet || 'No snippet available'}</p>
                        `;
                        resultsDiv.appendChild(resultItem);
                    });
                } else {
                    resultsDiv.innerHTML = '<div class="result-item"><p>No results found.</p></div>';
                }
            }).catch(err => {
                loadingDiv.classList.add('hidden');
                resultsDiv.innerHTML = `<div class="result-item"><p style="color: #ff4444;">${err.message}</p></div>`;
            });
    }, 2000);
});

document.getElementById('domino-search-btn').addEventListener('click', function() {
    const query = document.getElementById('domino-query').value;
    const resultsDiv = document.getElementById('domino-results');
    const loadingDiv = document.getElementById('loading');

    resultsDiv.innerHTML = '';
    loadingDiv.classList.remove('hidden');

    setTimeout(() => {
        fetch(`/domino-search?query=${encodeURIComponent(query)}`)
            .then(response => response.json())
            .then(data => {
                loadingDiv.classList.add('hidden');
                if (data.length > 0) {
                    resultsDiv.innerHTML = '';
                    data.forEach((result, index) => {
                        const resultItem = document.createElement('div');
                        resultItem.classList.add('result-item');
                        resultItem.innerHTML = `
                            <p class="result-title">${index + 1}. <a href="${result.link}" target="_blank">${result.title}</a></p>
                            <p class="result-snippet">${result.snippet || 'No snippet available'}</p>
                        `;
                        resultsDiv.appendChild(resultItem);
                    });
                } else {
                    resultsDiv.innerHTML = '<div class="result-item"><p>No results found.</p></div>';
                }
            }).catch(() => {
                loadingDiv.classList.add('hidden');
                resultsDiv.innerHTML = '<div class="result-item"><p style="color: #ff4444;">There was an error processing your request.</p></div>';
            });
    }, 2000);
});
