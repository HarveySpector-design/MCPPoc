import { LightningElement, track } from 'lwc';
import getAccounts from '@salesforce/apex/ClaudeMcpDemoAccountController.getAccounts';
import getTotalAccountCount from '@salesforce/apex/ClaudeMcpDemoAccountController.getTotalAccountCount';

const PAGE_SIZE = 5;

export default class ClaudeMcpDemoAccount extends LightningElement {
    @track accounts = [];
    @track isLoading = false;
    @track isLoadingMore = false;
    @track totalCount = 0;

    currentOffset = 0;

    connectedCallback() {
        this.loadTotalCount();
        this.loadAccounts(false);
    }

    loadTotalCount() {
        getTotalAccountCount()
            .then(count => {
                this.totalCount = count;
            })
            .catch(error => {
                console.error('Error fetching total count:', error);
            });
    }

    loadAccounts(isLoadMore) {
        if (isLoadMore) {
            this.isLoadingMore = true;
        } else {
            this.isLoading = true;
        }

        getAccounts({ pageSize: PAGE_SIZE, pageOffset: this.currentOffset })
            .then(result => {
                const processed = result.map(acc => ({
                    ...acc,
                    isExpanded: false,
                    chevronIcon: 'utility:chevronright',
                    hasContacts: acc.Contacts && acc.Contacts.length > 0,
                    contactCount: acc.Contacts ? acc.Contacts.length : 0,
                    Contacts: acc.Contacts || []
                }));
                this.accounts = [...this.accounts, ...processed];
                this.currentOffset += result.length;
            })
            .catch(error => {
                console.error('Error loading accounts:', error);
            })
            .finally(() => {
                this.isLoading = false;
                this.isLoadingMore = false;
            });
    }

    handleAccountClick(event) {
        const accountId = event.currentTarget.dataset.id;
        this.accounts = this.accounts.map(acc => {
            if (acc.Id === accountId) {
                const isExpanded = !acc.isExpanded;
                return {
                    ...acc,
                    isExpanded,
                    chevronIcon: isExpanded ? 'utility:chevrondown' : 'utility:chevronright'
                };
            }
            return acc;
        });
    }

    handleSeeMore() {
        this.loadAccounts(true);
    }

    get hasAccounts() {
        return this.accounts.length > 0;
    }

    get hasMore() {
        return this.accounts.length < this.totalCount;
    }

    get seeMoreLabel() {
        const remaining = this.totalCount - this.accounts.length;
        const nextBatch = Math.min(remaining, PAGE_SIZE);
        return this.isLoadingMore ? 'Loading...' : `See More (${nextBatch} of ${remaining} remaining)`;
    }
}
