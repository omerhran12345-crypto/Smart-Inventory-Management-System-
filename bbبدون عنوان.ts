private async executeAutomation(automation: any, payload: any) {
  try {
    switch (automation.action) {
      // ...
    }
  } catch (error) {
    this.logger.error(`فشل تنفيذ الأتمتة ${automation.id}: ${error.message}`);
    // يمكن تحديث حالة الأتمتة إلى 'failed'
  }
}