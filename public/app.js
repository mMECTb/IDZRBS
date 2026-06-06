async function getGitHubRepos() {
    const username = document.getElementById('gh-username').value;
    const url = `https://api.github.com/users/${username}/repos`;
    
    try {
        let response = await fetch(url);
        if (!response.ok) throw new Error('Користувача не знайдено');
        let repos = await response.json();
        
        let html = '<h3>Список репозиторіїв:</h3><ul>';
        repos.forEach(repo => {
            html += `<li><button onclick="getRepoDetails('${username}', '${repo.name}')">${repo.name}</button></li>`;
        });
        html += '</ul>';
        document.getElementById('gh-repos').innerHTML = html;
        document.getElementById('gh-details').innerHTML = '';
    } catch (e) {
        document.getElementById('gh-repos').innerHTML = `<p>Помилка: ${e.message}</p>`;
    }
}

async function getRepoDetails(owner, repo) {
    const detailsUrl = `https://api.github.com/repos/${owner}/${repo}`;
    const langsUrl = `https://api.github.com/repos/${owner}/${repo}/languages`;
    const commitsUrl = `https://api.github.com/repos/${owner}/${repo}/commits`;

    try {
        let [detailsRes, langsRes, commitsRes] = await Promise.all([
            fetch(detailsUrl),
            fetch(langsUrl),
            fetch(commitsUrl)
        ]);

        let details = await detailsRes.json();
        let langs = await langsRes.json();
        let commits = await commitsRes.json();

        let langsList = Object.keys(langs).length > 0 ? Object.keys(langs).join(', ') : 'Не визначено';
        
        let commitsHtml = '<ul>';
        if (Array.isArray(commits)) {
            commits.slice(0, 10).forEach(c => {
                commitsHtml += `<li>[${c.commit.author.date}] <b>${c.sha.substring(0, 7)}</b>: ${c.commit.message}</li>`;
            });
        } else {
            commitsHtml += '<li>Коміти відсутні або недоступні.</li>';
        }
        commitsHtml += '</ul>';

        document.getElementById('gh-details').innerHTML = `
            <hr>
            <h3>Дані репозиторію: ${details.name}</h3>
            <p><b>Опис:</b> ${details.description || 'Відсутній'}</p>
            <p><b>URL:</b> <a href="${details.html_url}" target="_blank">${details.html_url}</a></p>
            <p><b>Дата створення:</b> ${new Date(details.created_at).toLocaleString()}</p>
            <p><b>Останнє оновлення:</b> ${new Date(details.updated_at).toLocaleString()}</p>
            <p><b>Мови:</b> ${langsList}</p>
            <h4>Перелік комітів (останні 10):</h4>
            ${commitsHtml}
        `;
    } catch (e) {
        document.getElementById('gh-details').innerHTML = `<p>Помилка завантаження даних: ${e.message}</p>`;
    }
}

async function getWgStats() {
    const appId = document.getElementById('wg-appid').value;
    const nickname = document.getElementById('wg-nickname').value;
    
    if (!appId || !nickname) {
        document.getElementById('wg-stats').innerHTML = '<p>Введіть application_id та нікнейм.</p>';
        return;
    }

    const searchUrl = `https://api.worldoftanks.eu/wot/account/list/?application_id=${appId}&search=${nickname}`;

    try {
        let searchRes = await fetch(searchUrl);
        let searchData = await searchRes.json();

        if (searchData.status === 'ok' && searchData.data.length > 0) {
            const accountId = searchData.data[0].account_id;
            const statsUrl = `https://api.worldoftanks.eu/wot/account/info/?application_id=${appId}&account_id=${accountId}`;
            
            let statsRes = await fetch(statsUrl);
            let statsData = await statsRes.json();
            
            if (statsData.status === 'ok') {
                const player = statsData.data[accountId];
                const stats = player.statistics.all;
                
                document.getElementById('wg-stats').innerHTML = `
                    <hr>
                    <h3>Досягнення гравця: ${player.nickname}</h3>
                    <p><b>ID акаунта:</b> ${player.account_id}</p>
                    <p><b>Особистий рейтинг:</b> ${player.global_rating}</p>
                    <p><b>Створено акаунт:</b> ${new Date(player.created_at * 1000).toLocaleString()}</p>
                    <p><b>Кількість боїв:</b> ${stats.battles}</p>
                    <p><b>Перемоги:</b> ${stats.wins} (${((stats.wins / stats.battles) * 100).toFixed(2)}%)</p>
                    <p><b>Виживано:</b> ${stats.survived_battles}</p>
                    <p><b>Знищено техніки противника:</b> ${stats.frags}</p>
                    <p><b>Виявлено противників:</b> ${stats.spotted}</p>
                    <p><b>Знищено дерев:</b> ${player.statistics.trees_cut}</p>
                `;
            } else {
                throw new Error(statsData.error.message);
            }
        } else {
            document.getElementById('wg-stats').innerHTML = '<p>Гравця не знайдено або помилка API.</p>';
        }
    } catch (e) {
        document.getElementById('wg-stats').innerHTML = `<p>Помилка: ${e.message}</p>`;
    }
}