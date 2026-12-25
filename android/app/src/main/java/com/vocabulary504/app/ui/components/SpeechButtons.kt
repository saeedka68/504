package com.vocabulary504.app.ui.components

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.VolumeUp
import androidx.compose.material.icons.outlined.Speed
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

@Composable
fun SpeechPairButtons(
    onSpeakNormal: () -> Unit,
    onSpeakSlow: () -> Unit,
    label: String = "",
    iconOnly: Boolean = false,
    compact: Boolean = false,
    modifier: Modifier = Modifier
) {
    val suffix = if (label.isNotBlank()) " $label" else ""

    if (iconOnly) {
        Row(
            modifier = modifier,
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(
                onClick = onSpeakNormal,
                modifier = Modifier.size(if (compact) 34.dp else 40.dp)
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Outlined.VolumeUp,
                    contentDescription = "تلفظ عادی$suffix",
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(if (compact) 18.dp else 20.dp)
                )
            }
            IconButton(
                onClick = onSpeakSlow,
                modifier = Modifier.size(if (compact) 34.dp else 40.dp)
            ) {
                Icon(
                    imageVector = Icons.Outlined.Speed,
                    contentDescription = "تلفظ آهسته$suffix",
                    tint = Color(0xFF0D9488),
                    modifier = Modifier.size(if (compact) 18.dp else 20.dp)
                )
            }
        }
        return
    }

    val horizontalPad = if (compact) 10.dp else 12.dp
    val verticalPad = if (compact) 6.dp else 8.dp
    val iconSize = if (compact) 15.dp else 17.dp
    val textStyle = if (compact) {
        MaterialTheme.typography.labelSmall
    } else {
        MaterialTheme.typography.labelMedium
    }

    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        Surface(
            modifier = Modifier
                .clip(RoundedCornerShape(50))
                .clickable { onSpeakNormal() },
            shape = RoundedCornerShape(50),
            color = MaterialTheme.colorScheme.primary.copy(alpha = 0.12f)
        ) {
            Row(
                modifier = Modifier.padding(horizontal = horizontalPad, vertical = verticalPad),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Outlined.VolumeUp,
                    contentDescription = "تلفظ عادی$suffix",
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(iconSize)
                )
                Spacer(modifier = Modifier.width(4.dp))
                Text(
                    text = "عادی",
                    style = textStyle,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary
                )
            }
        }

        Surface(
            modifier = Modifier
                .clip(RoundedCornerShape(50))
                .clickable { onSpeakSlow() },
            shape = RoundedCornerShape(50),
            color = Color(0xFF14B8A6).copy(alpha = 0.14f)
        ) {
            Row(
                modifier = Modifier.padding(horizontal = horizontalPad, vertical = verticalPad),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = Icons.Outlined.Speed,
                    contentDescription = "تلفظ آهسته$suffix",
                    tint = Color(0xFF0D9488),
                    modifier = Modifier.size(iconSize)
                )
                Spacer(modifier = Modifier.width(4.dp))
                Text(
                    text = "آهسته",
                    style = textStyle,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF0D9488)
                )
            }
        }
    }
}
