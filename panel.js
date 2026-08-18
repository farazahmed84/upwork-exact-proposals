const jobTitleEl = document.getElementById('job-title');
const proposalCountEl = document.getElementById('proposal-count');
const statusEl = document.getElementById('status');

const TARGET = 'gql-query-get-auth-job-details-v2';

function checkRequests() {
    chrome.devtools.network.getHAR((harLog) => {
        const request = [...harLog.entries]
            .reverse()
            .find(entry => entry.request.url.includes(TARGET));

        if (!request) {
            statusEl.textContent = 'Upwork job request not found.';
            return;
        }

        request.getContent((content, encoding) => {
            try {
                if (!content) {
                    statusEl.textContent = 'Request found, but response body is empty.';
                    return;
                }

                if (encoding === 'base64') {
                    content = atob(content);
                }

                const data = JSON.parse(content);

                const job =
                    data?.data?.jobAuthDetails?.opening?.job;

                const title =
                    job?.info?.title || 'Upwork Job';

                const totalApplicants =
                    job?.clientActivity?.totalApplicants;

                if (totalApplicants === undefined || totalApplicants === null) {
                    statusEl.textContent =
                        'Request found, but totalApplicants was not found.';
                    return;
                }

                jobTitleEl.textContent = title;
                proposalCountEl.textContent =
                    totalApplicants + ' proposals';

                statusEl.textContent = '';

            } catch (error) {
                statusEl.textContent = 'Could not parse Upwork response.';
                console.error(error);
            }
        });
    });
}

checkRequests();

chrome.devtools.network.onRequestFinished.addListener((request) => {
    if (request.request.url.includes(TARGET)) {
        checkRequests();
    }
});