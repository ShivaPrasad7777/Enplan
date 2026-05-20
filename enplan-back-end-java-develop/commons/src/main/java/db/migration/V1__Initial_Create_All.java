package db.migration;

import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;
import com.iqg.enplan.commons.flyway.MigrationApiCaller;

public class V1__Initial_Create_All extends BaseJavaMigration {
    @Override
    public void migrate(Context context) throws Exception {
        // Re-run the same create-table template calls so tables are attempted again
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/entity_table.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/region_country.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/role.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/user_management.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/module_permissions.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/systemModule.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/countryStateCurrency.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/period_setup.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/test_dummy_table.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/two_factor_auth_config.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/two_factor_auth_sms_details.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/two_factor_auth_email_details.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/two_factor_auth_authenticator_details.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/totp_secret.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/teams_and_groups.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/system_notification_settings.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/sso_provider.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/sso_config.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/smtp_config_table.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/sms_gateway.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/sms_gateway_credentials.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/settings_time_zone.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/settings_time_format.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/settings_language_preference.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/settings_date_time_language_config.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/settings_date_format.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/saml_response.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/userinfo.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/authentication_method_master.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/authenticator_type_master.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/minimum_digits_master.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/authentication_configuration.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/datatypemaster.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/systemgroup.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/systemmethod.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/authenticator_app_config.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/email_otp.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/email_gateway_credentials.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/whatsapp_gateway_credentials.json");
        MigrationApiCaller.callWithTemplateFromResource("migration/templates/channel_integration_config.json");
         MigrationApiCaller.callWithTemplateFromResource("migration/templates/notification_type.json");

        // Re-run save-data templates where applicable
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/systemModuleSaveData.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/save_region_country.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/save_module_permissions.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/countryStateCurrencySaveData.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/sso_provider_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/sms_gateway_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/settings_time_zone_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/settings_time_format_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/settings_language_preference_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/settings_date_time_language_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/settings_date_format_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/notification_type_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/minimum_digits_master_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/authenticator_type_master_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/authentication_method_master_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/authentication_configuration_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/datatypemaster_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/systemgroup_save_data.json");
        MigrationApiCaller.callWithTemplateResourceSaveApi("migration/templates/systemmethod_save_data.json");

        // Create SizeMaster, Price and Currency tables with metadata using MasterTables/Save API
        // MigrationApiCaller.callWithMasterTablesTemplate("migration/templates/size_master.json");
        // MigrationApiCaller.callWithMasterTablesTemplate("migration/templates/price_master.json");
        // MigrationApiCaller.callWithMasterTablesTemplate("migration/templates/currency_master.json");
        // MigrationApiCaller.callWithMasterTablesTemplate("migration/templates/brand_master.json");
        // MigrationApiCaller.callWithMasterTablesTemplate("migration/templates/store_master.json");
        // MigrationApiCaller.callWithMasterTablesTemplate("migration/templates/promotion_master.json");
        // MigrationApiCaller.callWithMasterTablesTemplate("migration/templates/event_master.json");
        // MigrationApiCaller.callWithMasterTablesTemplate("migration/templates/season_master.json");
        // MigrationApiCaller.callWithMasterTablesTemplate("migration/templates/date_master.json");            


    }
}
