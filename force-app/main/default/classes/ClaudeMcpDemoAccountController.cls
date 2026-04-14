public with sharing class ClaudeMcpDemoAccountController {

    @AuraEnabled(cacheable=true)
    public static List<Account> getAccounts(Integer pageSize, Integer pageOffset) {
        return [
            SELECT Id, Name, Industry, Phone, BillingCity, BillingState,
                   (SELECT Id, Name, Email, Phone, Title FROM Contacts ORDER BY Name ASC)
            FROM Account
            ORDER BY Name ASC
            LIMIT :pageSize
            OFFSET :pageOffset
        ];
    }

    @AuraEnabled(cacheable=true)
    public static Integer getTotalAccountCount() {
        return [SELECT COUNT() FROM Account];
    }
}
