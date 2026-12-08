package com.psms.dto.analytics;

import com.psms.entity.PropertyStatus;

/**
 * Represents property count grouped by availability status.
 */
public class PropertyStatusBreakdownItem {

    private PropertyStatus status;
    private long count;

    public PropertyStatusBreakdownItem() {
    }

    public PropertyStatusBreakdownItem(PropertyStatus status, long count) {
        this.status = status;
        this.count = count;
    }

    public PropertyStatus getStatus() {
        return status;
    }

    public void setStatus(PropertyStatus status) {
        this.status = status;
    }

    public long getCount() {
        return count;
    }

    public void setCount(long count) {
        this.count = count;
    }
}
